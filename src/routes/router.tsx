import { createBrowserRouter, Navigate } from 'react-router-dom';

import { Login } from '../components/pages/Login/Login';
import { NotFound } from '../components/pages/NotFound/NotFound';

import { ActiveDeliveries } from '../components/pages/Admin/ActiveDeliveries/ActiveDeliveries';
import { NewBooking } from '../components/pages/Admin/NewBooking/NewBooking';
import { BookingDetail } from '../components/pages/Admin/BookingDetail/BookingDetail';
import { AssignDriver } from '../components/pages/Admin/AssignDriver/AssignDriver';
import { RouteBuilderPage } from '../components/pages/Admin/RouteBuilderPage/RouteBuilderPage';
import { UserManagement } from '../components/pages/Admin/UserManagement/UserManagement';
import { Problems } from '../components/pages/Admin/Problems/Problems';

import { Performance } from '../components/pages/Management/Performance/Performance';
import { CustomerService } from '../components/pages/Management/CustomerService/CustomerService';
import { Reports } from '../components/pages/Management/Reports/Reports';
import { Exceptions } from '../components/pages/Management/Exceptions/Exceptions';

import { Consignments } from '../components/pages/Supplier/Consignments/Consignments';
import { SchedulePickup } from '../components/pages/Supplier/SchedulePickup/SchedulePickup';
import { Labels } from '../components/pages/Supplier/Labels/Labels';

import { TrackDelivery } from '../components/pages/Customer/TrackDelivery/TrackDelivery';
import { BookDelivery } from '../components/pages/Customer/BookDelivery/BookDelivery';
import { History } from '../components/pages/Customer/History/History';
import { ReportIssue } from '../components/pages/Customer/ReportIssue/ReportIssue';

import { TodaysRun } from '../components/pages/Driver/TodaysRun/TodaysRun';
import { Profile } from '../components/pages/Driver/Profile/Profile';
import { StopDetail } from '../components/pages/Driver/StopDetail/StopDetail';
import { ProofOfDelivery } from '../components/pages/Driver/ProofOfDelivery/ProofOfDelivery';
import { ReportException } from '../components/pages/Driver/ReportException/ReportException';

import { AuthTemplate } from '../components/templates';
import { DriverLayout } from './DriverLayout';
import { RequireSession } from './RequireSession';
import { RoleLayout } from './RoleLayout';

/**
 * The whole route table for the prototype.
 *
 * Every screen the walkthrough reaches is declared here, so the five role
 * page-sets can be built independently: each one replaces the contents of its
 * own page components and nothing in this file has to move. Detail routes
 * take an `:id` because the seed uses real identifiers throughout, an order
 * id for a booking, an assignment or an exception.
 *
 * Every role's screens sit under their own `RequireSession`, so each branch
 * admits that role and nobody else (SR-18). Nobody signed in goes to
 * `/login`; the wrong role signed in goes to their own landing screen. An
 * address that matches nothing renders the not-found screen rather than an
 * empty document.
 */
/**
 * Vite writes the deployment prefix into BASE_URL with a trailing slash.
 * React Router wants it without one, and '/' when there is no prefix at all,
 * which is what dev and the tests run under.
 */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <Login /> },

  {
    element: <RequireSession role="admin" />,
    children: [
      {
        element: <RoleLayout role="admin" />,
        children: [
          { path: '/admin', element: <ActiveDeliveries /> },
          { path: '/admin/new', element: <NewBooking /> },
          { path: '/admin/order/:id', element: <BookingDetail /> },
          { path: '/admin/assign/:id', element: <AssignDriver /> },
          { path: '/admin/routes', element: <RouteBuilderPage /> },
          { path: '/admin/problems', element: <Problems /> },
          { path: '/admin/users', element: <UserManagement /> },
        ],
      },
    ],
  },

  {
    element: <RequireSession role="management" />,
    children: [
      {
        element: <RoleLayout role="management" />,
        children: [
          { path: '/management', element: <Performance /> },
          { path: '/management/service', element: <CustomerService /> },
          { path: '/management/reports', element: <Reports /> },
          { path: '/management/exceptions', element: <Exceptions /> },
        ],
      },
    ],
  },

  {
    element: <RequireSession role="supplier" />,
    children: [
      {
        element: <RoleLayout role="supplier" />,
        children: [
          { path: '/supplier', element: <Consignments /> },
          { path: '/supplier/pickup', element: <SchedulePickup /> },
          { path: '/supplier/labels', element: <Labels /> },
        ],
      },
    ],
  },

  {
    element: <RequireSession role="customer" />,
    children: [
      {
        element: <RoleLayout role="customer" />,
        children: [
          { path: '/customer', element: <TrackDelivery /> },
          { path: '/customer/book', element: <BookDelivery /> },
          { path: '/customer/history', element: <History /> },
          { path: '/customer/issue/:id', element: <ReportIssue /> },
        ],
      },
    ],
  },

  {
    element: <RequireSession role="driver" />,
    children: [
      {
        element: <DriverLayout />,
        children: [
          { path: '/driver', element: <TodaysRun /> },
          { path: '/driver/profile', element: <Profile /> },
          { path: '/driver/stop/:id', element: <StopDetail /> },
          { path: '/driver/pod/:id', element: <ProofOfDelivery /> },
          { path: '/driver/exception/:id', element: <ReportException /> },
        ],
      },
    ],
  },

  {
    path: '*',
    element: (
      <AuthTemplate strapline="Information management prototype">
        <NotFound />
      </AuthTemplate>
    ),
  },
], { basename });
