const SOURCE = /^[a-z0-9-]{1,32}$/;

/** Turns ?ref=GroupMe into "groupme"; anything unusable becomes "direct". */
export const cleanSource = (ref: string | null | undefined): string => {
  const s = (ref ?? '').trim().toLowerCase();
  return SOURCE.test(s) ? s : 'direct';
};
