import { useEffect, useState } from 'react';

/* Hauteur réellement visible : elle diminue quand le clavier du téléphone s'ouvre. */
export default function useViewportHeight() {
  const read = () => Math.round(window.visualViewport?.height || window.innerHeight);
  const [height, setHeight] = useState(read);

  useEffect(() => {
    const target = window.visualViewport || window;
    const update = () => setHeight(read());
    target.addEventListener('resize', update);
    return () => target.removeEventListener('resize', update);
  }, []);

  return height;
}