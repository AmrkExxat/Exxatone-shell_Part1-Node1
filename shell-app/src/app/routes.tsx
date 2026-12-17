import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { useEffect } from 'react';
import { SessionProvider, useSession } from './data/SessionContext';
import { SiteProfileDProvider } from './data/SiteProfileDContext';
import { SiteShell } from './shells/SiteShell';
import { SchoolShell } from './shells/SchoolShell';
import { LauncherChrome } from './shells/LauncherChrome';
import { LoginPage } from './screens/auth/LoginPage';
import { ChooseProductsPage } from './screens/launcher/ChooseProductsPage';
import { AllSitesLaunchPage } from './screens/sites/AllSitesLaunchPage';
import { AllSchoolsLaunchPage } from './screens/schools/AllSchoolsLaunchPage';
import { SiteDashboard } from './screens/site/SiteDashboard';
import { SchoolDashboard } from './screens/school/SchoolDashboard';
import { PlaceholderPage } from './screens/PlaceholderPage';
import { SchoolPartnersLayout } from './screens/partners/SchoolPartnersLayout';
import { SchoolPartnersListPage } from './screens/partners/SchoolPartnersListPage';
import { SchoolPartnerDetailPage } from './screens/partners/SchoolPartnerDetailPage';
import { AvailabilityLayout } from './screens/availability/AvailabilityLayout';
import { AvailabilityOverviewPage } from './screens/availability/AvailabilityOverviewPage';
import { AvailabilityListPage } from './screens/availability/AvailabilityListPage';
import { AvailabilityTabPlaceholder } from './screens/availability/AvailabilityTabPlaceholder';
import { SchedulesLayout } from './screens/schedules/SchedulesLayout';
import { SchedulesOverviewPage } from './screens/schedules/SchedulesOverviewPage';
import { SchedulesListPage } from './screens/schedules/SchedulesListPage';
import { SchedulesTabPlaceholder } from './screens/schedules/SchedulesTabPlaceholder';
import { ScheduleDetailPage } from './screens/schedules/ScheduleDetailPage';
import { SiteConfigurationLayout } from './screens/site-configuration/SiteConfigurationLayout';
import { DesignationsPage } from './screens/site-configuration/DesignationsPage';
import { LocationGroupingPage } from './screens/site-configuration/LocationGroupingPage';
import { SiteConfigurationSectionPlaceholder } from './screens/site-configuration/SiteConfigurationSectionPlaceholder';
import { ScheduleClearancePage } from './screens/site-configuration/ScheduleClearancePage';
import { ProfileDetailsPage } from './screens/site-profile-d/ProfileDetailsPage';
import { SiteProfileDPage } from './screens/site-profile-d/SiteProfileDPage';
import { SiteProfileDPreviewTab, SiteProfileDPublicPage } from './screens/site-profile-d/SiteProfileDPublicPage';
import { JobsPage } from './components/JobsPage';
import type { ProductKind } from './data/session';

// NOTE: The "Network Layer" (consortium) surfaces were a parallel project and are
// intentionally not routed in this shell. NetworkShell / NetworkDashboard / MembersPage
// and LaunchSelectPage remain in the codebase for future iterations.

/** Redirect unauthenticated users to /login */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!session.isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [session.isAuthenticated, navigate]);

  if (!session.isAuthenticated) return null;
  return <>{children}</>;
}

function RootLayout() {
  return (
    <SessionProvider>
      <SiteProfileDProvider>
        <Outlet />
      </SiteProfileDProvider>
    </SessionProvider>
  );
}

function LauncherLayout({ product }: { product: ProductKind }) {
  return (
    <RequireAuth>
      <LauncherChrome product={product}>
        <Outlet />
      </LauncherChrome>
    </RequireAuth>
  );
}

function SiteLayout() {
  return (
    <RequireAuth>
      <SiteShell />
    </RequireAuth>
  );
}

function SchoolLayout() {
  return (
    <RequireAuth>
      <SchoolShell />
    </RequireAuth>
  );
}

/**
 * React Router v7 route tree — one line per screen under shell layouts.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'profile/:siteId/d', element: <SiteProfileDPreviewTab /> },
      { path: 'profile/:siteId/d/view', element: <SiteProfileDPublicPage /> },
      { path: 'profile/:siteId/d-next', element: <SiteProfileDPreviewTab /> },
      { path: 'profile/:siteId/d-next/view', element: <SiteProfileDPublicPage /> },

      {
        path: 'choose-products',
        element: (
          <RequireAuth>
            <ChooseProductsPage />
          </RequireAuth>
        ),
      },

      {
        path: 'sites',
        element: <LauncherLayout product="site" />,
        children: [{ index: true, element: <AllSitesLaunchPage /> }],
      },

      {
        path: 'schools',
        element: <LauncherLayout product="school" />,
        children: [{ index: true, element: <AllSchoolsLaunchPage /> }],
      },

      {
        path: 'site/:siteId',
        element: <SiteLayout />,
        children: [
          { index: true, element: <SiteDashboard /> },
          { path: 'jobs/*', element: <JobsPageAdapter /> },
          { path: 'locations', element: <PlaceholderPage title="Locations" /> },
          { path: 'personnel', element: <PlaceholderPage title="Personnel" /> },
          {
            path: 'partners',
            element: <SchoolPartnersLayout />,
            children: [
              { index: true, element: <SchoolPartnersListPage /> },
              { path: ':partnerId', element: <SchoolPartnerDetailPage /> },
            ],
          },
          {
            path: 'availability',
            element: <AvailabilityLayout />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <AvailabilityOverviewPage /> },
              { path: 'list', element: <AvailabilityListPage /> },
              {
                path: 'map',
                element: <AvailabilityTabPlaceholder title="Map View" />,
              },
              {
                path: 'reports',
                element: <AvailabilityTabPlaceholder title="Reports" />,
              },
            ],
          },
          { path: 'slot-requests', element: <PlaceholderPage title="Slot Requests" /> },
          {
            path: 'schedules',
            element: <SchedulesLayout />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <SchedulesOverviewPage /> },
              { path: 'list', element: <Navigate to="all" replace /> },
              { path: 'list/all', element: <SchedulesListPage listKind="all" /> },
              { path: 'list/group', element: <SchedulesListPage listKind="group" /> },
              { path: 'list/individual', element: <SchedulesListPage listKind="individual" /> },
              {
                path: 'calendar',
                element: <SchedulesTabPlaceholder title="Calendar" />,
              },
              {
                path: 'report',
                element: <SchedulesTabPlaceholder title="Report" />,
              },
              { path: ':scheduleId', element: <ScheduleDetailPage /> },
            ],
          },
          { path: 'reports', element: <PlaceholderPage title="Reports" /> },
          { path: 'site-profile', element: <SiteProfileDPage /> },
          { path: 'site-profile/leo', element: <ProfileDetailsPage /> },
          { path: 'site-profile/build', element: <Navigate to="../site-profile/leo" replace /> },
          { path: 'site-profile-next', element: <SiteProfileDPage /> },
          { path: 'site-profile-next/leo', element: <ProfileDetailsPage /> },
          { path: 'site-profile-next/build', element: <Navigate to="../site-profile-next/leo" replace /> },
          {
            path: 'site-configuration',
            element: <SiteConfigurationLayout />,
            children: [
              { index: true, element: <Navigate to="site-details/designations" replace /> },
              { path: 'site-details/profile-details', element: <ProfileDetailsRedirect /> },
              { path: 'site-details/designations', element: <DesignationsPage /> },
              { path: 'site-details/location-grouping', element: <LocationGroupingPage /> },
              {
                path: 'site-details/schedule-clearance',
                element: <ScheduleClearancePage />,
              },
              {
                path: 'availability-details/discipline-specialization',
                element: (
                  <SiteConfigurationSectionPlaceholder title="Discipline & Specialization" />
                ),
              },
              {
                path: 'availability-details/program-type',
                element: <SiteConfigurationSectionPlaceholder title="Program Type" />,
              },
              {
                path: 'availability-details/schedule-details',
                element: <SiteConfigurationSectionPlaceholder title="Schedule Details" />,
              },
              {
                path: 'availability-details/shifts',
                element: <SiteConfigurationSectionPlaceholder title="Shifts" />,
              },
              {
                path: 'program-partners/category',
                element: <SiteConfigurationSectionPlaceholder title="Category" />,
              },
              {
                path: 'configure-activities/onboarding-requirements',
                element: <SiteConfigurationSectionPlaceholder title="Onboarding Requirements" />,
              },
              {
                path: 'configure-activities/ongoing-activities',
                element: <SiteConfigurationSectionPlaceholder title="Ongoing Activities" />,
              },
              {
                path: 'configure-activities/offboarding-activities',
                element: <SiteConfigurationSectionPlaceholder title="Offboarding Activities" />,
              },
            ],
          },
        ],
      },

      {
        path: 'school/:schoolId',
        element: <SchoolLayout />,
        children: [
          { index: true, element: <SchoolDashboard /> },
          { path: 'explore', element: <PlaceholderPage title="Explore & apply for Availability" /> },
          { path: 'dashboard', element: <PlaceholderPage title="Dashboard" /> },
          { path: 'requests', element: <PlaceholderPage title="Requests" /> },
          { path: 'schedules', element: <PlaceholderPage title="Schedules" /> },
          { path: 'reports', element: <PlaceholderPage title="Reports" /> },
        ],
      },

      { path: '*', element: <Navigate to="/login" replace /> },
    ],
  },
]);

/** Legacy `site-details/profile-details` jumps straight to the canonical full-width Site Profile (or Leo composer when `?leo=1`). */
function ProfileDetailsRedirect() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const [params] = useSearchParams();
  if (params.get('leo') === '1') {
    return <Navigate to={`/site/${siteId}/site-profile/leo?leo=1`} replace />;
  }
  return <Navigate to={`/site/${siteId}/site-profile?from=config`} replace />;
}

/** Adapt existing JobsPage (path/nav props) into the site shell outlet */
function JobsPageAdapter() {
  const navigate = useNavigate();
  return (
    <JobsPage
      currentPath="/jobs"
      onNavigate={(href) => {
        navigate(href.startsWith('/jobs') ? '.' : href);
      }}
    />
  );
}
