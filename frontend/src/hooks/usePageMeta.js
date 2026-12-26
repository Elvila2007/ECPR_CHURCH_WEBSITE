import { useEffect } from 'react';
import { setPageMeta } from '../utils/seo';

const usePageMeta = (title, description, path, image) => {
  useEffect(() => {
    setPageMeta({ title, description, path: path || window.location.pathname, image });
  }, [title, description, path, image]);
};

export default usePageMeta;
