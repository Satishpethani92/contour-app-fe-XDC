// Provides proper type to formatted identity
// e.g OU=Bank B, O=Contour - Bank B, L=Singapore, C=SG
export type Identity = string;

// Provides proper type to version string
// e.g x.x.x
export type Version = string;

// Provides proper type to scopeId string
// DEVNOTE: This is a temporary solution until we have a proper solution for scopeId check maybe using a custom type with regex
// e.g BUILTIN:2d10a7e4-0675-459d-b081-8de3c421aa25
export type ScopeId = string;

export type IPAddress = string;
