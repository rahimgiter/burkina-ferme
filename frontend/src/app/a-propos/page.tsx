import LegalLayout from '@/components/landing/LegalLayout';

export const metadata = {
  title: 'À propos | Burkina Ferme',
  description: "Découvrez la mission et la vision de Burkina Ferme, plateforme SaaS de gestion agricole.",
};

export default function AProposPage() {
  return (
    <LegalLayout
      title="À propos de Burkina Ferme"
      subtitle="Notre mission : moderniser la gestion des exploitations agricoles au Burkina Faso."
    >
      <h2>Notre histoire</h2>
      <p>
        Burkina Ferme est né d&apos;un constat simple : la plupart des exploitations
        agricoles et d&apos;élevage au Burkina Faso gèrent encore leurs activités sur
        papier, dans des cahiers ou des feuilles Excel dispersées.
      </p>
      <p>
        Cette organisation entraîne des pertes, des oublis et une absence totale de
        visibilité sur la rentabilité réelle des activités. Nous avons décidé de changer
        cela en créant une plateforme complète, adaptée aux réalités du terrain.
      </p>

      <h2>Notre vision</h2>
      <p>
        Devenir la solution de référence pour la gestion intégrale des exploitations
        agricoles et d&apos;élevage en Afrique de l&apos;Ouest, accessible depuis un
        téléphone, une tablette ou un ordinateur, même sans connexion internet.
      </p>

      <h2>Nos valeurs</h2>
      <ul>
        <li><strong>Simplicité</strong> : une interface pensée pour les utilisateurs peu familiers avec l&apos;informatique.</li>
        <li><strong>Fiabilité</strong> : des données précises, sécurisées et isolées par exploitation.</li>
        <li><strong>Adaptation au terrain</strong> : mode hors ligne, saisie rapide, langues locales à terme.</li>
        <li><strong>Transparence</strong> : pas de paiement en ligne, pas de commission cachée sur vos ventes.</li>
      </ul>

      <h2>Notre engagement</h2>
      <p>
        Nous nous engageons à fournir un outil fiable, à accompagner nos utilisateurs
        dans leur prise en main, et à faire évoluer la plateforme en fonction de leurs
        retours concrets.
      </p>
    </LegalLayout>
  );
}