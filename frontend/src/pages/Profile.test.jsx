import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Profile from './Profile.jsx';
import * as usersApi from '../api/users.js';
import * as friendsApi from '../api/friends.js';
import { renderAt, alice } from '../test/render.jsx';
import { makePlan } from '../test/fixtures.js';

vi.mock('../api/users.js');
vi.mock('../api/friends.js');

const bo = { id: 'u2', name: 'Bo', bio: 'Hiker', interests: ['trekking'], travelStyle: 'budget' };
const show = (profile) => {
  usersApi.getUser.mockResolvedValue({ user: profile });
  return renderAt(<Profile />, { path: '/profile/:id', route: `/profile/${profile.id}` });
};

describe('Profile page', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    usersApi.getUserTrips.mockResolvedValue({ hosted: [], joined: [] });
    friendsApi.listFriends.mockResolvedValue({ items: [] });
    friendsApi.listBlocks.mockResolvedValue({ items: [] });
  });

  it('shows_another_users_profile_with_friend_and_block_buttons', async () => {
    show(bo);
    expect(await screen.findByRole('heading', { name: 'Bo' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Add Friend' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Block' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit profile' })).not.toBeInTheDocument();
  });

  it('sends_a_friend_request_and_shows_it_as_sent', async () => {
    friendsApi.sendFriendRequest.mockResolvedValue({ friendshipId: 'f1' });
    show(bo);

    await userEvent.click(await screen.findByRole('button', { name: 'Add Friend' }));

    expect(friendsApi.sendFriendRequest).toHaveBeenCalledWith('u2');
    expect(await screen.findByText('Friend Request sent')).toBeInTheDocument();
  });

  it('blocks_the_user_and_offers_unblock', async () => {
    friendsApi.blockUser.mockResolvedValue(undefined);
    show(bo);

    await userEvent.click(await screen.findByRole('button', { name: 'Block' }));
    expect(friendsApi.blockUser).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Block' }));

    expect(friendsApi.blockUser).toHaveBeenCalledWith('u2');
    expect(await screen.findByRole('button', { name: 'Unblock' })).toBeInTheDocument();
  });

  it('shows_unfriend_when_already_friends', async () => {
    friendsApi.listFriends.mockResolvedValue({ items: [{ friendshipId: 'f1', user: { id: 'u2', name: 'Bo' } }] });
    show(bo);
    expect(await screen.findByRole('button', { name: 'Unfriend' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add Friend' })).not.toBeInTheDocument();
  });

  it('shows_the_trips_the_user_hosts_and_has_joined', async () => {
    usersApi.getUserTrips.mockResolvedValue({
      hosted: [makePlan({ id: 'p1', title: 'Spiti Loop' })],
      joined: [makePlan({ id: 'p2', title: 'Goa Weekend' })],
    });
    show(bo);

    expect(await screen.findByRole('link', { name: 'Spiti Loop' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Goa Weekend' })).toBeInTheDocument();
  });

  it('shows_interests_as_tags_and_an_avatar_with_the_initials', async () => {
    show(bo);

    expect(await screen.findByRole('img', { name: "Bo's avatar" })).toHaveTextContent('B');
    expect(screen.getByRole('list', { name: 'Interests' })).toHaveTextContent('Trekking');
  });

  it('lets_the_user_edit_their_own_profile_and_saves_picked_tags', async () => {
    usersApi.updateMe.mockResolvedValue({ user: { ...alice, name: 'Alice B', interests: ['food', 'culture'] } });
    show({ ...alice, bio: '', travelStyle: null, photoUrl: null });

    await userEvent.click(await screen.findByRole('button', { name: 'Edit profile' }));
    await userEvent.click(screen.getByRole('button', { name: /Food/ }));
    await userEvent.click(screen.getByRole('button', { name: /Culture/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));

    expect(usersApi.updateMe).toHaveBeenCalledWith(expect.objectContaining({ interests: ['food', 'culture'] }));
    expect(await screen.findByRole('heading', { name: 'Alice B' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add Friend' })).not.toBeInTheDocument();
  });
});
