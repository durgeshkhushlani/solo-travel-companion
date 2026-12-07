import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminDashboard from './AdminDashboard.jsx';
import { ConfirmProvider } from '../../components/Confirm.jsx';
import ProtectedRoute from '../../components/ProtectedRoute.jsx';
import { AuthContext } from '../../context/AuthContext.jsx';
import * as adminApi from '../../api/admin.js';
import { admin, alice } from '../../test/render.jsx';
import { makePlan } from '../../test/fixtures.js';

vi.mock('../../api/admin.js');

// Mounts the dashboard behind the same guard App.jsx uses for /admin.
function renderAdminRoute(user) {
  return render(
    <AuthContext.Provider value={{ user, loading: false }}>
      <ConfirmProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/" element={<p>home page</p>} />
            <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          </Routes>
        </MemoryRouter>
      </ConfirmProvider>
    </AuthContext.Provider>
  );
}

// Risky actions ask first; this answers the question in the dialog that appears.
const answer = (name) => userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name }));

describe('AdminDashboard', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    adminApi.getStats.mockResolvedValue({ users: 12, plans: 5, requests: 9, messages: 40 });
    adminApi.listUsers.mockResolvedValue({
      items: [
        { id: 'a1', name: 'Root', role: 'ADMIN', active: true },
        { id: 'u2', name: 'Bo', role: 'USER', active: true },
        { id: 'u3', name: 'Cy', role: 'USER', active: false },
      ],
    });
    adminApi.listAdminPlans.mockResolvedValue({ items: [makePlan({ id: 'p1', title: 'Hampi Trek' })] });
  });

  it('does_not_show_the_admin_panel_or_call_the_api_for_a_normal_user', () => {
    renderAdminRoute(alice);
    expect(screen.getByRole('heading', { name: /can't go in there/i })).toBeInTheDocument();
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
    expect(adminApi.getStats).not.toHaveBeenCalled();
  });

  it('shows_platform_stats_to_an_admin', async () => {
    renderAdminRoute(admin);
    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(screen.getByText('Join Requests')).toBeInTheDocument();
    expect(screen.getByText('40')).toBeInTheDocument();
  });

  it('deactivates_an_active_user', async () => {
    adminApi.setUserActive.mockResolvedValue({});
    renderAdminRoute(admin);

    await userEvent.click(await screen.findByRole('button', { name: 'Deactivate Bo' }));
    expect(adminApi.setUserActive).not.toHaveBeenCalled();
    await answer('Deactivate');

    expect(adminApi.setUserActive).toHaveBeenCalledWith('u2', false);
  });

  it('does_not_deactivate_when_the_admin_cancels_the_question', async () => {
    renderAdminRoute(admin);

    await userEvent.click(await screen.findByRole('button', { name: 'Deactivate Bo' }));
    await answer('Cancel');

    expect(adminApi.setUserActive).not.toHaveBeenCalled();
  });

  it('reactivates_a_deactivated_user', async () => {
    adminApi.setUserActive.mockResolvedValue({});
    renderAdminRoute(admin);

    await userEvent.click(await screen.findByRole('button', { name: 'Reactivate Cy' }));

    expect(adminApi.setUserActive).toHaveBeenCalledWith('u3', true);
  });

  it('stops_an_admin_from_deactivating_themselves', async () => {
    renderAdminRoute(admin);
    expect(await screen.findByRole('button', { name: 'Deactivate Root' })).toBeDisabled();
  });

  it('deletes_a_travel_plan_permanently_only_after_a_warning', async () => {
    adminApi.deleteAdminPlan.mockResolvedValue(undefined);
    renderAdminRoute(admin);

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Hampi Trek permanently' }));
    expect(screen.getByRole('dialog')).toHaveTextContent(/permanent and cannot be reversed/i);
    expect(adminApi.deleteAdminPlan).not.toHaveBeenCalled();
    await answer('Delete permanently');

    expect(adminApi.deleteAdminPlan).toHaveBeenCalledWith('p1');
  });

  it('hides_a_travel_plan_after_a_question_and_it_can_be_restored', async () => {
    adminApi.hideAdminPlan.mockResolvedValue(undefined);
    adminApi.restoreAdminPlan.mockResolvedValue(undefined);
    adminApi.listAdminPlans.mockResolvedValue({
      items: [makePlan({ id: 'p1', title: 'Hampi Trek' }), { ...makePlan({ id: 'p2', title: 'Old Trek' }), hidden: true }],
    });
    renderAdminRoute(admin);

    await userEvent.click(await screen.findByRole('button', { name: 'Hide Hampi Trek' }));
    await answer('Hide trip');
    await userEvent.click(screen.getByRole('button', { name: 'Restore Old Trek' }));

    expect(adminApi.hideAdminPlan).toHaveBeenCalledWith('p1');
    expect(adminApi.restoreAdminPlan).toHaveBeenCalledWith('p2');
    expect(screen.getByText('Hidden')).toBeInTheDocument();
  });

  it('shows_the_server_error_when_a_toggle_fails', async () => {
    adminApi.setUserActive.mockRejectedValue({ response: { data: { error: 'Cannot deactivate the last Admin' } } });
    renderAdminRoute(admin);

    await userEvent.click(await screen.findByRole('button', { name: 'Deactivate Bo' }));
    await answer('Deactivate');

    expect(await screen.findByRole('alert')).toHaveTextContent('last Admin');
  });
});
