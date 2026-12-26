import { useRef } from 'react';

export const useReveal = () => {};

export const useCountUp = (target) => {
  const ref = useRef(null);
  return [target, ref];
};
