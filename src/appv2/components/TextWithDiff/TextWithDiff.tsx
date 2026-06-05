import React from 'react';
import { Text, TextExtendedProps } from '@contour/ui-templates/components';
import { Fragment, useMemo } from 'react';
import {
  DIFF_DELETE,
  DIFF_EQUAL,
  DIFF_INSERT,
  textDifferencesWordMode
} from 'src/appv2/utils/diff';
import { useTheme } from 'styled-components';

type TextWithDiffProps = TextExtendedProps & {
  source?: string;
  target?: string;
};

const WhiteSpace = () => <span>&nbsp;&nbsp;</span>;

const TextWithDiff = ({
  source = '',
  target = '',
  style,
  ...textProps
}: TextWithDiffProps) => {
  const theme = useTheme();

  const diffs = useMemo(
    () => textDifferencesWordMode({ text1: source, text2: target }),
    [source, target]
  );

  return (
    <Text
      {...textProps}
      wordBreak="break-word"
      style={{ ...style, whiteSpace: 'pre-wrap' }}
    >
      {diffs.map(([operation, text], index) => {
        switch (operation) {
          case DIFF_INSERT:
            return (
              <Fragment key={index}>
                {index > 0 && <WhiteSpace />}
                <ins
                  key={index}
                  style={{
                    fontFamily: 'inherit',
                    color: theme.global?.colors?.errorRed as string
                  }}
                >
                  {text}
                </ins>
              </Fragment>
            );
          case DIFF_DELETE:
            return (
              <Fragment key={index}>
                {index > 0 && <WhiteSpace />}
                <del
                  key={index}
                  style={{
                    fontFamily: 'inherit',
                    color: theme.global?.colors?.errorRed as string
                  }}
                >
                  {text}
                </del>
              </Fragment>
            );
          case DIFF_EQUAL:
            return (
              <span key={index} style={{ fontFamily: 'inherit' }}>
                {text}
              </span>
            );
          default:
            return undefined;
        }
      })}
    </Text>
  );
};

export default TextWithDiff;
