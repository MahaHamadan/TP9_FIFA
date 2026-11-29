export const selectCurrentUser = (state) => state.auth.currentUser;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectUsers = (state) => state.auth.users;
export const selectFavoriteClubIds = (state) =>
  state.auth.currentUser?.favoriteClubIds || [];

export const selectChampionships = (state) => state.leagues.items;
export const selectChampionshipsLoading = (state) => state.leagues.loading;
export const selectClubs = (state) => state.clubs.items;
export const selectClubsLoading = (state) => state.clubs.loading;
export const selectPlayers = (state) => state.players.items;
export const selectPlayersLoading = (state) => state.players.loading;
export const selectMatches = (state) => state.matches.items;
export const selectMatchesLoading = (state) => state.matches.loading;
