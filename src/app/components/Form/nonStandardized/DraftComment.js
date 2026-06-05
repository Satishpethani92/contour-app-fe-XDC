import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { commentService } from '../../../services';
import { format } from '../../../wrappers/datefns';
import Accordion from '../../Common/Accordion';

const DraftComment = ({ commentList, newComment, onCommentChange }) => {
  const { t } = useTranslation();
  const openCommentPanel = () => {
    let value = newComment;
    commentService.show({
      value,
      onChange: event => {
        value = event.target.value;
      },
      onConfirm: () => {
        onCommentChange(value);
      }
    });
  };

  const clearComment = () => {
    onCommentChange('');
    commentService.hide();
  };

  return (
    <Accordion header={'common.label.internalComments'}>
      <div className="lc-form-section-body has-padding-horizontal">
        <div className="lc-form-row">
          <div className="vt-col is-12">
            <label className="lc-form-label">
              {t('common.text.visibleInternalComments')}
            </label>
            {Array.isArray(commentList) &&
              commentList
                .filter(draftComment => !!draftComment)
                .map((draftComment, index) => (
                  <div className="trail-internal-comment" key={index}>
                    <div className="trail-internal-comment-head">
                      <strong>
                        <span>{draftComment.userDisplayedName}</span>
                      </strong>
                      <span className="time">
                        {format(
                          new Date(draftComment.created),
                          'yyyy/MM/dd hh:mm:ss'
                        )}
                      </span>
                    </div>
                    <div className="trail-internal-comment-body">
                      {draftComment.comment}
                    </div>
                  </div>
                ))}
            <NewComment className="is-print-lc-form-input is-print-format">
              {newComment}
            </NewComment>
          </div>
        </div>
        <div className="lc-form-row">
          <div className="vt-col is-12">
            {newComment ? (
              <React.Fragment>
                <button
                  data-testid="editComment"
                  className="vt-btn is-link"
                  onClick={openCommentPanel}
                >
                  {t('common.button.editComment')}
                </button>
                <button
                  data-testid="removeComment"
                  className="vt-btn is-link"
                  onClick={clearComment}
                >
                  {t('common.button.removeComment')}
                </button>
              </React.Fragment>
            ) : (
              <button
                data-testid="addComment"
                className="vt-btn is-link"
                onClick={openCommentPanel}
              >
                {t('common.button.addComment')}
              </button>
            )}
          </div>
        </div>
      </div>
    </Accordion>
  );
};

const NewComment = styled.div`
  min-height: 42px;
`;

export default DraftComment;
