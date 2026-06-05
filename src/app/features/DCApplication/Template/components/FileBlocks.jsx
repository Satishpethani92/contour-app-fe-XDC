import React from 'react';
import { withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { Link } from 'react-router-dom';
import { httpService } from 'Services';
import styled, { css } from 'styled-components';

import { format } from '../../../../wrappers/datefns';

const TITLE_MAX_LENGTH = 25;

const Wrapper = styled.div`
  vertical-align: top;
  display: inline-block;
  padding: 0 16px;
  margin-bottom: 32px;
`;

export const BLOCK_WIDTH = 172; // used for calculating whether to show more/less template toggle
const FileCard = styled(Link)`
  display: block;
  width: 140px;
  height: 181px;
  background-color: #f1f1f2;
  position: relative;
  clip-path: polygon(0 0, 0 100%, 100% 100%, 100% 25%, 75% 0);
  ${props =>
    !props.isEditable &&
    css`
      cursor: pointer;
    `}
`;

const Content = styled.div`
  margin: 0;
  position: absolute;
  top: 50%;
  left: 50%;
  -ms-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
  text-align: center;
`;

const IconWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  position: absolute;
  bottom: 0;
  width: 100%;
`;

const StyledSVG = styled(SVG)`
  cursor: pointer;
  margin: 10px;
`;

const StarIcon = styled(StyledSVG)`
  position: absolute;
  right: 0;
  bottom: 0;
`;

const MainText = styled.div`
  color: #858585;
  font-size: 12px;
  line-height: 14px;
`;

const SubText = styled.div`
  color: #afafaf;
  font-size: 10px;
  margin-top: 24px;
`;

const Label = styled.div`
  height: 32px;
  padding: 0 10px;
  width: 140px;
  word-wrap: break-word;
  text-align: center;
  font-size: 14px !important;
  line-height: 16px !important;
  color: #4a4a4a;

  max-width: 100%;
  margin: 16px auto 0;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
`;

class RawTemplateBlock extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isStarred: props.template.starred
    };
  }

  onStarIconClick = async event => {
    event.preventDefault();

    if (this.state.isStarred) {
      this.setState({ isStarred: false });
      await httpService.unpinTemplate(this.props.template.id);
    } else {
      this.setState({ isStarred: true });
      await httpService.pinTemplate(this.props.template.id);
    }
  };

  render() {
    const { template, isEditable, onDeleteIconClick, t } = this.props;
    const { id, title, createdBy, createdAt, updatedBy, updatedAt } = template;
    const { isStarred } = this.state;

    return (
      <Wrapper>
        <FileCard
          to={
            isEditable
              ? `/ui/requests/template/edit?template=${id}`
              : `/ui/requests/create/lc?template=${id}`
          }
        >
          <Content>
            {updatedBy && updatedAt ? (
              <>
                <MainText>
                  {t(
                    'features.DCApplication.Template.components.Modals.FileBlocks.text.templateUpdater',
                    { updatedBy, updatedAt: format(updatedAt, 'yy/MM/dd') }
                  )}
                </MainText>
                <SubText>
                  {t(
                    'features.DCApplication.Template.components.Modals.FileBlocks.text.templateCreator',
                    { createdBy }
                  )}
                </SubText>
              </>
            ) : (
              <MainText>
                {t(
                  'features.DCApplication.Template.components.Modals.FileBlocks.text.templateCreatorWithDate',
                  { createdBy, createdAt: format(createdAt, 'yy/MM/dd') }
                )}
              </MainText>
            )}
          </Content>
          {isEditable ? (
            <IconWrapper>
              <Link to={`/ui/requests/template/edit?template=${id}`}>
                <StyledSVG src="/assets/icons/edit-square.svg" />
              </Link>
              <StyledSVG
                src={`/assets/icons/${
                  isStarred ? 'star-filled' : 'star-empty'
                }.svg`}
                onClick={this.onStarIconClick}
              />
              <StyledSVG
                src="/assets/icons/bin.svg"
                onClick={onDeleteIconClick}
              />
            </IconWrapper>
          ) : (
            <IconWrapper>
              <StarIcon
                src={`/assets/icons/${
                  isStarred ? 'star-filled' : 'star-empty'
                }.svg`}
                onClick={this.onStarIconClick}
              />
            </IconWrapper>
          )}
        </FileCard>
        <Label>
          {typeof title === 'string'
            ? `${title.substr(0, TITLE_MAX_LENGTH)}${
                title.length > TITLE_MAX_LENGTH ? '...' : ''
              }`
            : ''}
        </Label>
      </Wrapper>
    );
  }
}
export const TemplateBlock = withTranslation()(RawTemplateBlock);

const CreateBlockFile = styled(Link)`
  width: 140px;
  height: 181px;
  display: block;
  position: relative;
  cursor: pointer;

  ${props =>
    props.applyPrimaryColor &&
    css`
      div {
        background-color: ${props => props.theme.primary_color};
        opacity: 0.3;
      }

      svg {
        color: ${props => props.theme.primary_color};
      }
    `};
`;

const CreateBlockFileCard = styled.div`
  width: 140px;
  height: 181px;
  background-color: #f1f1f2;
  position: relative;
  clip-path: polygon(0 0, 0 100%, 100% 100%, 100% 25%, 75% 0);
  margin: 0;
  position: absolute;
  top: 50%;
  left: 50%;
  -ms-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`;

const CreateBlockPlusIcon = styled(SVG)`
  margin: 0;
  position: absolute;
  top: 50%;
  left: 50%;
  -ms-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`;

export const CreateBlock = ({ to, label, applyPrimaryColor = false }) => {
  return (
    <Wrapper>
      <CreateBlockFile to={to} applyPrimaryColor={applyPrimaryColor}>
        <CreateBlockFileCard />
        <CreateBlockPlusIcon src="/assets/svgs/plus.svg" />
      </CreateBlockFile>
      <Label>{label}</Label>
    </Wrapper>
  );
};
