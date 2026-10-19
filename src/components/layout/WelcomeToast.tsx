import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStudyData } from '../../context/StudyDataContext';

export function WelcomeToast() {
  const { data } = useStudyData();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timeout = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div role="status" aria-live="polite" aria-atomic="true">
      {visible && (
        <div className="welcome-toast">
          <p>Hallo {data.studyConfig.studentName}, willkommen zurück!</p>
          <button
            type="button"
            className="icon-button"
            aria-label="Begrüßung schließen"
            onClick={() => setVisible(false)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
