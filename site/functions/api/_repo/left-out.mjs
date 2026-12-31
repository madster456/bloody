// Repositories that are not shown, because their owner asked for it. One is written `owner/name`, all of an
// owner's `owner`, in small letters. What is named here is answered after the next deployment.

const LEFT_OUT = [];

/** Whether the docs of `owner/name` are not shown here. */
export function isLeftOut(owner, name, list = LEFT_OUT) {
  const who = owner.toLowerCase();
  return list.includes(who) || list.includes(`${who}/${name.toLowerCase()}`);
}
