import { BrowserRouter as NativeBrowserRouter } from 'react-router-dom';
import { history } from './history';

export default class BrowserRouter extends NativeBrowserRouter {
  history = history;
}
