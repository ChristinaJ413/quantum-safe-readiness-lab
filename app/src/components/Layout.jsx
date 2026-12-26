import React from 'react';
import { Outlet } from 'react-router-dom';
import { Theme, Content } from '@carbon/react';
import AppHeader from './Header';
import ProgressIndicatorBar from './ProgressIndicatorBar';

export default function Layout() {
  return (
    <Theme theme="g10">
      <AppHeader />
      <div className="lab-shell-content">
        <ProgressIndicatorBar />
        <Content id="main-content" className="lab-main-container">
          <Outlet />
        </Content>
      </div>
    </Theme>
  );
}
