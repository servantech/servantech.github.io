import { useEffect, useRef } from 'react';

// Kullanıcı turu (driver.js). Yalnızca masaüstü 3D sahnede çalışır; driver.js ayrı parça olarak, tur başlayınca yüklenir.
// İlk ziyarette boot'tan sonra kendiliğinden başlar; "Take the tour" bağlantısıyla tekrar izlenir.
const SEEN = 'soc-tour-seen';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function until(test, timeout = 5000) {
  const t0 = Date.now();
  while (!test() && Date.now() - t0 < timeout) await wait(100);
}

export default function Tour({ ready, run, onRoom, onOpen }) {
  const api = useRef({ onRoom, onOpen });
  api.current = { onRoom, onOpen };
  const active = useRef(null);

  const start = async () => {
    if (active.current) return;
    try {
      localStorage.setItem(SEEN, '1');
    } catch {
      /* gizli mod: sorun değil */
    }
    const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css')]);
    api.current.onRoom();
    await wait(700);

    let poll = null;
    const stopPoll = () => {
      if (poll) clearInterval(poll);
      poll = null;
    };

    const d = driver({
      showProgress: true,
      progressText: '{{current}} / {{total}}',
      nextBtnText: 'Next',
      doneBtnText: 'Done',
      showButtons: ['next', 'close'],
      overlayColor: '#030610',
      overlayOpacity: 0.72,
      stagePadding: 10,
      stageRadius: 10,
      popoverClass: 'soc-tour',
      steps: [
        {
          popover: {
            title: 'Welcome to the SOC room',
            description: 'A 30-second tour of how this workstation works. Press Esc any time to skip.',
          },
        },
        {
          element: '#tour-nav',
          popover: {
            title: 'Menu',
            description: 'Each button flies the camera to a monitor and opens its terminal. Projects, Skills and About, Articles, Contact: left to right, the same order as the screens.',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          popover: {
            title: 'Click the room itself',
            description: 'You can also click a monitor: the first click moves in, the second opens the terminal. The server rack on the right is Contact. Move the mouse to look around.',
            onNextClick: async () => {
              api.current.onOpen('skills');
              await until(() => document.getElementById('screen-term'), 6000);
              await wait(1200);
              d.moveNext();
            },
          },
        },
        {
          element: '#screen-term',
          onHighlighted: () => {
            // Terminal parallax ile hareket eder; vurguyu her karede yeniden hizala.
            poll = setInterval(() => d.refresh(), 60);
          },
          onDeselected: stopPoll,
          popover: {
            title: 'A working shell',
            description: 'The content opens as a terminal. Try help, ls, cat about.txt, projects or skills. Arrow keys recall earlier commands. Esc closes it.',
            side: 'left',
            align: 'center',
            onNextClick: async () => {
              stopPoll();
              api.current.onRoom();
              await wait(1100);
              d.moveNext();
            },
          },
        },
        {
          element: '#tour-incident',
          popover: {
            title: 'Incident Mode',
            description: 'Try it: the room goes red, the monitors switch to a simulated PowerShell incident with a timeline and IOCs. Everything on screen is demo data.',
            side: 'top',
            align: 'end',
          },
        },
        {
          popover: {
            title: 'That is it',
            description: 'Look around, open a terminal, read the write-ups. You can replay this tour from the link at the bottom left, and Classic view is a plain version of the site.',
          },
        },
      ],
      onDestroyed: () => {
        stopPoll();
        active.current = null;
        api.current.onRoom();
      },
    });
    active.current = d;
    d.drive();
  };

  useEffect(() => {
    if (!ready) return undefined;
    let seen = false;
    try {
      seen = !!localStorage.getItem(SEEN);
    } catch {
      /* yok say */
    }
    if (seen) return undefined;
    const t = setTimeout(start, 4600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (run > 0 && ready) start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  useEffect(() => () => active.current?.destroy(), []);

  return null;
}
