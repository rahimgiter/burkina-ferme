import LegalLayout from '@/components/landing/LegalLayout';

export const metadata = {
  title: 'Mentions légales | Burkina Ferme',
};

export default function MentionsLegalesPage() {
  return (
    <LegalLayout
      title="Mentions légales"
      subtitle="Informations relatives à l'éditeur de la plateforme"
    >
      <h2>Éditeur de la plateforme</h2>
      <p>
        <strong>Burkina Ferme</strong><br />
        Plateforme SaaS de gestion agricole et d&apos;élevage<br />
        Ouagadougou, Burkina Faso
      </p>

      <h2>Contact</h2>
      <ul>
        <li>Email : contact@burkinaferme.bf</li>
        <li>Téléphone : +226 70 00 00 00</li>
      </ul>

      <h2>Hébergement</h2>
      <p>
        Les serveurs hébergeant la plateforme sont situés dans une région respectant les
        exigences de sécurité et de conformité de la loi burkinabè sur la protection des
        données personnelles.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        L&apos;ensemble des contenus présents sur la plateforme (textes, logos, images,
        code source) est la propriété exclusive de Burkina Ferme, sauf mention contraire.
        Toute reproduction sans autorisation écrite est interdite.
      </p>

      <h2>Responsabilité éditoriale</h2>
      <p>
        Les informations diffusées sur la plateforme sont fournies à titre indicatif.
        Elles ne sauraient engager la responsabilité de l&apos;éditeur pour des décisions
        prises par les utilisateurs sur cette base.
      </p>

      <h2>Cookies</h2>
      <p>
        La plateforme utilise uniquement des cookies techniques nécessaires au
        fonctionnement du service (authentification, session). Aucun cookie publicitaire
        n&apos;est utilisé.
      </p>
    </LegalLayout>
  );
}