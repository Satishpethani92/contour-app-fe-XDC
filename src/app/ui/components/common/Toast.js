import React from 'react';
import SVG from 'react-inlinesvg';
import { ToastContainer as ReactToastContainer, Slide } from 'react-toastify';
import styled from 'styled-components';
import 'react-toastify/dist/ReactToastify.css';
import '../../../../style/_react-toastify.scss';

import { colors } from '../Variables';

export const TOAST_POSITION = {
  TOP_RIGHT: 'top-right',
  TOP_CENTER: 'top-center',
  TOP_LEFT: 'top-left',
  BOTTOM_RIGHT: 'bottom-right',
  BOTTOM_CENTER: 'bottom-center',
  BOTTOM_LEFT: 'bottom-left'
};

const TOAST_TYPE = {
  SUCCESS: 'SUCCESS'
};

const StyledSVG = styled(SVG)`
  vertical-align: middle;
`;

const Content = styled.span`
  margin: 0 20px;
  color: ${colors.slateGray};
`;

const Wrapper = styled.div`
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
`;

//  example:
//  import { ToastContainer, toast, Slide } from 'react-toastify';
//  <ToastContainer
//     position="bottom-left"
//     autoClose={6000}
//     transition={Slide}
//     hideProgressBar
//  />
//
//  call it
//  toast(
//     <Toast>
//         hello world!
//     </Toast>
//  );
//

export const Toast = ({
  type = TOAST_TYPE.SUCCESS,
  children,
  ...restProps
}) => {
  return (
    <Wrapper data-testid={restProps['data-testid']}>
      <StyledSVG
        src={
          type === TOAST_TYPE.SUCCESS ? '/assets/icons/success-toast.svg' : ''
        }
      />
      <Content>{children}</Content>
    </Wrapper>
  );
};

export const ToastContainer = ({
  position = TOAST_POSITION.BOTTOM_LEFT,
  hideProgressBar = false,
  transition = Slide,
  autoClose = 6000,
  ...restProps
}) => {
  return (
    <ReactToastContainer
      position={position}
      autoClose={autoClose}
      transition={transition}
      hideProgressBar={hideProgressBar}
      {...restProps}
    />
  );
};

export default Toast;
