import { version as appVersion } from '../../package.json';
import { Panel } from '../components/cards/Panel';
import { StudyDataImport } from '../components/settings/StudyDataImport';
import { StudyDataExport } from '../components/settings/StudyDataExport';
import { StudyDataReset } from '../components/settings/StudyDataReset';
import { StudyDataStorageNotice } from '../components/settings/StudyDataStorageNotice';
import { studyDataVersion } from '../types/studyDataDocument';
import { StudyDataFileSave } from '../components/settings/StudyDataFileSave';
import { StudyStructureEditor } from '../components/settings/StudyStructureEditor';
import { PwaInstallation } from '../components/settings/PwaInstallation';

export function SettingsPage() {
  return (
    <div className="page-content">
      <Panel
        title="Deine Daten"
        description="Backup und Wiederherstellung für dein persönliches Dashboard."
      >
        <p>Alle Studiendaten werden lokal auf diesem Gerät gespeichert.</p>
        <StudyDataStorageNotice />
        <p className="footnote">
          Die Speicherung gilt für diesen Browser und diese Adresse. Ein JSON-Backup lässt sich auch
          in einem anderen Browser importieren.
        </p>
        <p className="footnote">
          Datenformat: Version {studyDataVersion} · App-Version: {appVersion}
        </p>
      </Panel>
      <Panel
        title="Studienstruktur"
        description="Gesamtumfang, Hauptbereiche und optionale Unterbereiche an dein Studium anpassen."
      >
        <StudyStructureEditor />
      </Panel>
      <Panel title="Studyly als App" description="Installation und Zugriff auf diesem Gerät.">
        <PwaInstallation />
      </Panel>
      <div className="two-column">
        <Panel title="Daten übernehmen">
          <StudyDataImport />
        </Panel>
        <Panel title="Backup und Neustart">
          <StudyDataFileSave />
          <StudyDataExport />
          <StudyDataReset />
        </Panel>
      </div>
    </div>
  );
}
