import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { versionSelector } from '../redux';

export default () => {
  const version = useSelector(versionSelector);

  const compatible = useMemo(
    () => isVersionCompatible(Feature.LOCSupport, version),
    [version]
  );

  return compatible;
};
