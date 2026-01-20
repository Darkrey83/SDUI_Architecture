import React, { createContext, useState } from 'react';
import InstituteLoader from '../screens/InstituteLoader';

const OverlayContext = createContext({
  visible: false,
  show: () => { },
  hide: () => { },
});

const OverlayProvider = ({ children }) => {
  const [visible, setVisible] = useState(false);

  const show = () => setVisible(true);
  const hide = () => setVisible(false);

  return (
    <OverlayContext.Provider value={{ visible, show, hide }}>
      {children}
      {visible && <InstituteLoader/>}
    </OverlayContext.Provider>
  );
};

export { OverlayContext, OverlayProvider };