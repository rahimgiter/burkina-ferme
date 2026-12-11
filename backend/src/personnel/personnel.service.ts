import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class PersonnelService {
  constructor(private prisma: PrismaService) {}

  // ==================== EMPLOYEES ====================

  async findEmployees(tenantId: string) {
    return this.prisma.employee.findMany({
      where: { exploitation: { tenantId } },
      include: {
        site: { select: { id: true, name: true, type: true } },
        _count: {
          select: { tasks: { where: { status: { not: 'done' } } } },
        },
      },
      orderBy: [{ status: 'asc' }, { firstName: 'asc' }],
    });
  }

  async findOneEmployee(id: string, tenantId: string) {
    const emp = await this.prisma.employee.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        site: { select: { id: true, name: true, type: true } },
        tasks: {
          orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
          take: 50,
        },
      },
    });
    if (!emp) throw new NotFoundException('Employe introuvable');

    const now = new Date();
    const tasks = emp.tasks;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const blocked = tasks.filter((t) => t.status === 'blocked').length;
    const overdue = tasks.filter((t) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < now).length;

    return {
      ...emp,
      stats: { total: tasks.length, todo, inProgress, done, blocked, overdue },
    };
  }

  async createEmployee(dto: CreateEmployeeDto, tenantId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const hireDate = dto.hireDate ? new Date(dto.hireDate) : null;

    return this.prisma.employee.create({
      data: {
        exploitationId: dto.exploitationId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        email: dto.email,
        position: dto.position,
        siteId: dto.siteId,
        status: dto.status || 'active',
        hireDate,
        notes: dto.notes,
      },
      include: {
        site: { select: { id: true, name: true } },
      },
    });
  }

  async updateEmployee(id: string, dto: UpdateEmployeeDto, tenantId: string) {
    const emp = await this.prisma.employee.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!emp) throw new NotFoundException('Employe introuvable');

    return this.prisma.employee.update({
      where: { id },
      data: {
        ...(dto.firstName !== undefined && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.position !== undefined && { position: dto.position }),
        ...(dto.siteId !== undefined && { siteId: dto.siteId || null }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
      include: {
        site: { select: { id: true, name: true } },
      },
    });
  }

  // ==================== TASKS ====================

  async findTasks(tenantId: string, status?: string, assigneeId?: string) {
    return this.prisma.task.findMany({
      where: {
        exploitation: { tenantId },
        ...(status ? { status } : {}),
        ...(assigneeId ? { assigneeId } : {}),
      },
      include: {
        assignee: {
          select: { id: true, firstName: true, lastName: true, position: true },
        },
        site: { select: { id: true, name: true } },
      },
      orderBy: [
        { status: 'asc' },
        { priority: 'desc' },
        { dueDate: 'asc' },
        { createdAt: 'desc' },
      ],
    });
  }

  async createTask(dto: CreateTaskDto, tenantId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : null;

    return this.prisma.task.create({
      data: {
        exploitationId: dto.exploitationId,
        title: dto.title,
        description: dto.description,
        priority: dto.priority,
        dueDate,
        recurrence: dto.recurrence || 'none',
        assigneeId: dto.assigneeId,
        siteId: dto.siteId,
        notes: dto.notes,
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async updateTask(id: string, dto: UpdateTaskDto, tenantId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!task) throw new NotFoundException('Tache introuvable');

    const completedAt =
      dto.status === 'done' && task.status !== 'done'
        ? new Date()
        : dto.status && dto.status !== 'done'
        ? null
        : task.completedAt;

    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.priority !== undefined && { priority: dto.priority }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.dueDate !== undefined && { dueDate: new Date(dto.dueDate) }),
        ...(dto.recurrence !== undefined && { recurrence: dto.recurrence }),
        ...(dto.assigneeId !== undefined && { assigneeId: dto.assigneeId || null }),
        ...(dto.siteId !== undefined && { siteId: dto.siteId || null }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
        completedAt,
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    // Si la tache vient d'etre terminee et est recurrente, creer la prochaine occurrence
    if (
      dto.status === 'done' &&
      task.status !== 'done' &&
      task.recurrence !== 'none'
    ) {
      await this.createNextOccurrence(task, tenantId);
    }

    return updated;
  }

  private async createNextOccurrence(
    task: { exploitationId: string; title: string; description: string | null; priority: string; recurrence: string; assigneeId: string | null; siteId: string | null; dueDate: Date | null; notes: string | null },
    _tenantId: string,
  ) {
    const nextDueDate = task.dueDate ? new Date(task.dueDate) : new Date();
    if (task.recurrence === 'daily') nextDueDate.setDate(nextDueDate.getDate() + 1);
    else if (task.recurrence === 'weekly') nextDueDate.setDate(nextDueDate.getDate() + 7);
    else if (task.recurrence === 'monthly') nextDueDate.setMonth(nextDueDate.getMonth() + 1);

    await this.prisma.task.create({
      data: {
        exploitationId: task.exploitationId,
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: 'todo',
        dueDate: nextDueDate,
        recurrence: task.recurrence,
        assigneeId: task.assigneeId,
        siteId: task.siteId,
        notes: task.notes,
      },
    });
  }

  async deleteTask(id: string, tenantId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!task) throw new NotFoundException('Tache introuvable');
    return this.prisma.task.delete({ where: { id } });
  }

  async getStats(tenantId: string) {
    const now = new Date();
    const [employees, tasks] = await Promise.all([
      this.prisma.employee.count({
        where: { exploitation: { tenantId }, status: 'active' },
      }),
      this.prisma.task.findMany({
        where: { exploitation: { tenantId } },
        select: { status: true, dueDate: true },
      }),
    ]);

    const todo = tasks.filter((t) => t.status === 'todo').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const overdue = tasks.filter(
      (t) =>
        t.status !== 'done' && t.dueDate && new Date(t.dueDate) < now,
    ).length;

    return { employees, todo, inProgress, done, overdue, total: tasks.length };
  }
}