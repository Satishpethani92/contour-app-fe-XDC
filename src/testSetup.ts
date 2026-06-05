import '@testing-library/jest-dom';
import fetchMock from 'jest-fetch-mock';
import './app/i18n';

jest.mock('react-inlinesvg');
jest.mock('moment-timezone');
fetchMock.enableMocks();

Element.prototype.scrollIntoView = jest.fn();
window.scrollTo = jest.fn();

const DATE_TO_USE = new Date(2019, 9, 1);
jest.spyOn(Date, 'now').mockImplementation(() => DATE_TO_USE.valueOf());
