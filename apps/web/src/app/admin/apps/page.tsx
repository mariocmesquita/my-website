import { AppsPageClient } from './AppsPageClient';

export default function AppsPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="font-spectral text-3xl font-bold text-foreground">Apps</h1>
        <p className="mt-1 text-sm text-muted-foreground">Gerencie os apps exibidos no seu site.</p>
      </div>
      <AppsPageClient />
    </div>
  );
}
