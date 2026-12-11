import LegalLayout from '@/components/landing/LegalLayout';

export const metadata = {
  title: 'Conditions générales | Burkina Ferme',
};

export default function CGUPage() {
  return (
    <LegalLayout
      title="Conditions générales d'utilisation"
      subtitle="Dernière mise à jour : décembre 2026"
    >
      <h2>1. Objet</h2>
      <p>
        Les présentes conditions générales d&apos;utilisation (CGU) régissent l&apos;accès
        et l&apos;utilisation de la plateforme Burkina Ferme, service SaaS de gestion
        agricole et d&apos;élevage accessible à l&apos;adresse burkinaferme.bf.
      </p>

      <h2>2. Accès au service</h2>
      <p>
        L&apos;accès à la plateforme est réservé aux utilisateurs disposant d&apos;un compte
        créé par l&apos;administrateur de la plateforme ou par le propriétaire de
        l&apos;exploitation. Toute demande de démonstration ou d&apos;inscription fait
        l&apos;objet d&apos;une validation préalable.
      </p>

      <h2>3. Compte utilisateur</h2>
      <p>
        Chaque utilisateur est responsable de la confidentialité de ses identifiants
        (email et mot de passe, ou code PIN pour les employés de terrain). Toute action
        réalisée depuis un compte est réputée effectuée par son titulaire.
      </p>

      <h2>4. Utilisation acceptable</h2>
      <p>L&apos;utilisateur s&apos;engage à :</p>
      <ul>
        <li>Utiliser la plateforme conformément à sa destination professionnelle</li>
        <li>Ne pas tenter de contourner les mesures de sécurité</li>
        <li>Ne pas porter atteinte aux droits de tiers</li>
        <li>Signaler tout incident ou faille de sécurité</li>
      </ul>

      <h2>5. Abonnement et paiement</h2>
      <p>
        Aucun paiement en ligne n&apos;est effectué sur la plateforme. Les abonnements
        sont encaissés hors plateforme (virement, Mobile Money, espèces ou chèque) puis
        enregistrés par l&apos;administrateur. Les statuts de paiement visibles dans
        l&apos;application sont de simples indicateurs de suivi.
      </p>

      <h2>6. Disponibilité</h2>
      <p>
        La plateforme est accessible 24h/24 et 7j/7, sous réserve des opérations de
        maintenance planifiées et des cas de force majeure. Un objectif de disponibilité
        de 99,5 % par mois est visé.
      </p>

      <h2>7. Responsabilité</h2>
      <p>
        Burkina Ferme met tout en œuvre pour assurer la fiabilité des données et des
        calculs. Toutefois, la plateforme fournit des données de gestion, pas une
        comptabilité légale. L&apos;utilisateur reste responsable des décisions prises
        sur la base des informations affichées.
      </p>

      <h2>8. Résiliation</h2>
      <p>
        En cas de résiliation, l&apos;utilisateur dispose d&apos;un accès en lecture et
        export de ses données pendant 30 jours, avant suppression définitive.
      </p>

      <h2>9. Droit applicable</h2>
      <p>
        Les présentes CGU sont régies par le droit burkinabè. Tout litige relève de la
        compétence des tribunaux de Ouagadougou.
      </p>
    </LegalLayout>
  );
}