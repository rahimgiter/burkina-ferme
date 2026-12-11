import LegalLayout from '@/components/landing/LegalLayout';

export const metadata = {
  title: 'Politique de confidentialité | Burkina Ferme',
};

export default function ConfidentialitePage() {
  return (
    <LegalLayout
      title="Politique de confidentialité"
      subtitle="Dernière mise à jour : décembre 2026"
    >
      <h2>1. Données collectées</h2>
      <p>
        Burkina Ferme collecte uniquement les données nécessaires au fonctionnement du
        service : informations de compte (nom, email, téléphone), données d&apos;exploitation
        (animaux, productions, stocks, finances) et données techniques (logs, appareil).
      </p>

      <h2>2. Finalité du traitement</h2>
      <ul>
        <li>Fourniture du service de gestion agricole</li>
        <li>Amélioration continue de la plateforme</li>
        <li>Support utilisateur et assistance</li>
        <li>Statistiques anonymisées</li>
      </ul>

      <h2>3. Base légale</h2>
      <p>
        Le traitement est fondé sur l&apos;exécution du contrat (abonnement au service)
        et sur le consentement de l&apos;utilisateur pour les communications commerciales.
      </p>

      <h2>4. Conservation</h2>
      <ul>
        <li>Données de compte : pendant la durée de l&apos;abonnement + 30 jours</li>
        <li>Journaux d&apos;audit : 24 mois</li>
        <li>Sauvegardes : 30 jours (quotidiennes), 12 mois (mensuelles)</li>
      </ul>

      <h2>5. Partage des données</h2>
      <p>
        Vos données ne sont jamais vendues ni partagées avec des tiers à des fins
        commerciales. Elles peuvent être traitées par nos sous-traitants techniques
        (hébergeur, service email) dans le cadre strict du service.
      </p>

      <h2>6. Vos droits</h2>
      <p>
        Conformément à la loi n° 001-2021/AN du 30 mars 2021 portant protection des
        données à caractère personnel au Burkina Faso, vous disposez d&apos;un droit
        d&apos;accès, de rectification, d&apos;opposition et de suppression de vos données.
        Toute demande est traitée sous 30 jours.
      </p>

      <h2>7. Sécurité</h2>
      <ul>
        <li>Chiffrement TLS pour tous les échanges</li>
        <li>Chiffrement au repos des données sensibles</li>
        <li>Isolation stricte par exploitation (tenant)</li>
        <li>Authentification JWT avec rotation des tokens</li>
        <li>Journalisation des accès sensibles</li>
      </ul>

      <h2>8. Autorité de contrôle</h2>
      <p>
        Commission de l&apos;informatique et des libertés (CIL) du Burkina Faso.
        Pour toute réclamation : cil.gov.bf
      </p>
    </LegalLayout>
  );
}