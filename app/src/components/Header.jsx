import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Header,
  HeaderName,
  HeaderMenuButton,
  SideNav,
  SideNavItems,
  SideNavLink,
  SkipToContent,
  HeaderContainer
} from '@carbon/react';
import {
  Education,
  Industry,
  CheckmarkOutline,
  Code,
  Rocket
} from '@carbon/icons-react';

const STOPS = [
  { path: '/learn', label: '1. Learn', icon: Education },
  { path: '/industries', label: '2. Industries', icon: Industry },
  { path: '/readiness', label: '3. Readiness Check', icon: CheckmarkOutline },
  { path: '/inventory', label: '4. Crypto Inventory', icon: Code },
  { path: '/next-step', label: '5. Your Next Step', icon: Rocket }
];

export default function AppHeader() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <HeaderContainer
      render={({ isSideNavExpanded, onClickSideNavExpand }) => (
        <Header aria-label="Quantum Safe Readiness Lab">
          <SkipToContent />
          <HeaderMenuButton
            aria-label={isSideNavExpanded ? 'Close navigation' : 'Open navigation'}
            onClick={onClickSideNavExpand}
            isActive={isSideNavExpanded}
            aria-expanded={isSideNavExpanded}
          />
          <HeaderName
            prefix=""
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('/learn')}
          >
            Quantum Safe Readiness Lab
          </HeaderName>

          <SideNav
            aria-label="Lab Navigation Stops"
            expanded={isSideNavExpanded}
            isPersistent={false}
          >
            <SideNavItems>
              {STOPS.map((stop) => {
                const isActive = location.pathname === stop.path;
                const IconComponent = stop.icon;
                return (
                  <SideNavLink
                    key={stop.path}
                    renderIcon={IconComponent}
                    isActive={isActive}
                    onClick={() => {
                      navigate(stop.path);
                      if (onClickSideNavExpand && isSideNavExpanded) {
                        onClickSideNavExpand();
                      }
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {stop.label}
                  </SideNavLink>
                );
              })}
            </SideNavItems>
          </SideNav>
        </Header>
      )}
    />
  );
}
