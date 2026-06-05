import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setNavs, resetNavs, NodeAdminNavs } from '../redux';

export const useFeatureNavs = (navs: NodeAdminNavs) => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(setNavs(navs));
    return () => {
      dispatch(resetNavs());
    };
  }, [dispatch, navs]);
};
