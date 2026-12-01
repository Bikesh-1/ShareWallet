/**
 * Key-derivation salt for socket tokens. It makes them cryptographically
 * distinct from NextAuth session cookies, so neither can be used as the other.
 */
export const SOCKET_TOKEN_SALT = "sharewallet-socket-token";
