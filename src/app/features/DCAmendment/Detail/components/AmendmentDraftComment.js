import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import DraftComment from '../../../../components/Form/nonStandardized/DraftComment';
import { setComment } from '../../../../components/Form/redux/formSlice';

const AmendmentDraftComment = () => {
  const dispatch = useDispatch();
  const { comment, draftComments } = useSelector(state => state.form);

  const changeComment = value => dispatch(setComment({ value }));

  return (
    <DraftComment
      commentList={draftComments}
      newComment={comment}
      onCommentChange={changeComment}
    />
  );
};

export default AmendmentDraftComment;
