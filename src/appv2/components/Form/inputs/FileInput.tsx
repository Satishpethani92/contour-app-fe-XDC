import React, { useContext, useMemo } from 'react';
import {
  FormContext,
  FileInput as FI,
  FileInputExtendedProps as FIProps,
  Box,
  BoxProps,
  Grid,
  Text
} from '@contour/ui-templates/components';
import { DraftFill } from '@contour/ui-templates/icons';
import NoValue from 'src/appv2/components/NoValue';
import { formatFileSize } from 'src/appv2/utils/file';
import { FormFieldChangeEvent } from '../types';

type FileDetailsProps = BoxProps & { file: File };

const FileDetails = ({ file, ...boxProps }: FileDetailsProps) => {
  return (
    <Box border pad="small" round="xxsmall" {...boxProps}>
      <Grid
        gap="xsmall"
        rows={['min-content', 'min-content']}
        columns={['max-content', '1fr']}
        areas={[
          { name: 'icon', start: [0, 0], end: [0, 0] },
          { name: 'name', start: [1, 0], end: [1, 0] },
          { name: 'size', start: [1, 1], end: [1, 1] }
        ]}
      >
        <Box gridArea="icon">
          <DraftFill />
        </Box>
        <Text gridArea="name">{file.name}</Text>
        <Text color="steelGrey" gridArea="size">
          {formatFileSize(file.size)}
        </Text>
      </Grid>
    </Box>
  );
};

const StaticDetails = ({
  name,
  render
}: {
  name?: string;
  render?: (...args: any[]) => void;
}) => {
  const { useFormInput } = useContext(FormContext);
  const files = (useFormInput(name, undefined, undefined)[0] || []) as File[];

  if (!name) return null;
  if (!files.length) return <NoValue />;
  return (
    <Box width="max-content">
      {files.map((file, i) => (
        <Box key={i}>{render?.(file) ?? <FileDetails file={file} />}</Box>
      ))}
    </Box>
  );
};

export type FileInputProps = FIProps & {
  onChange?: FormFieldChangeEvent;
};

export const FileInput: React.FC<FileInputProps> = ({
  onChange,
  ...props
}: FileInputProps) => {
  const { name, readOnly, renderFile } = props;
  const render = useMemo(
    () => renderFile ?? ((file: File) => <FileDetails file={file} />),
    [renderFile]
  );
  /** @todo add support for component's value props */
  /** @todo move to component library? */
  if (readOnly) return <StaticDetails name={name} render={render} />;
  return (
    <FI
      multiple
      renderFile={render}
      onChange={e => onChange && onChange(e.target.files)}
      messages={{
        dropPromptMultiple: 'Drag and drop your files anywhere or',
        browse: 'Choose files to upload'
      }} // TODO - Read text from i18n
      {...props}
    />
  );
};
