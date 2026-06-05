/** @todo cache does not work. https://contour.atlassian.net/browse/FFE-115 */
import Axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig
} from 'axios';
import { history } from 'src/router';
import { contourException } from 'src/app/services/contourException';
import { stitchUrl } from 'src/appv2/utils/url';

const API_VERSION = '/api/v1';

type AxiosRequestInterceptor<
  T extends InternalAxiosRequestConfig = InternalAxiosRequestConfig
> = (config: T) => T;

type AxiosResponseInterceptor<T extends AxiosResponse = AxiosResponse> = (
  config: T
) => T;

type ExtendedAxiosRequestConfig = AxiosRequestConfig & {
  pathParams?: { [key: string]: any };
};

type ExtendedInternalAxiosRequestConfig = InternalAxiosRequestConfig & {
  pathParams?: { [key: string]: any };
};

type HttpBaseOptions = {
  baseUrl?: string;
  defaultHeaders?: { [key: string]: any };
  vauth?: string;
};

type HTTPRequestInterceptor =
  AxiosRequestInterceptor<ExtendedInternalAxiosRequestConfig>;
type HTTPResponseInterceptor = AxiosResponseInterceptor<AxiosResponse>;
type HTTPErrorInterceptor = (error: any, exception: any) => void;

// Export for FE backward compatibility purpose
export class HttpBase {
  private static localInstance: HttpBase;

  private static csrfStorageKey = 'csrftoken';

  private cache: { [key: string]: any };

  private _callbacks: {
    requests: HTTPRequestInterceptor[];
    responses: HTTPResponseInterceptor[];
    errors: HTTPErrorInterceptor[];
  } = {
    requests: [],
    responses: [],
    errors: []
  };

  private axios: AxiosInstance;

  constructor(options?: HttpBaseOptions) {
    this.cache = {};
    this.axios = Axios.create();
    const { baseUrl, defaultHeaders, vauth } = options ?? {};
    this.axios.defaults.baseURL = baseUrl;
    this.axios.defaults.headers.common = {
      ...this.axios.defaults.headers.common,
      ...defaultHeaders
    };
    if (vauth) {
      this.axios.defaults.headers.common['X-VAuthentication'] = vauth;
    }
    this.axios.interceptors.request.use(
      this.requestInterceptor,
      this.errorHandler
    );
    this.axios.interceptors.response.use(
      this.responseInterceptor,
      this.errorHandler
    );
  }

  public static get instance() {
    if (!HttpBase.localInstance) {
      HttpBase.localInstance = new HttpBase({
        baseUrl: API_VERSION
      });
    }

    return HttpBase.localInstance;
  }

  public set callbacks(cbs: {
    request?: HTTPRequestInterceptor;
    response?: HTTPResponseInterceptor;
    error?: HTTPErrorInterceptor;
  }) {
    cbs.request && this._callbacks.requests.push(cbs.request);
    cbs.response && this._callbacks.responses.push(cbs.response);
    cbs.error && this._callbacks.errors.push(cbs.error);
  }

  public static setQueryParameters = <
    T extends Record<string, string> = Record<string, string>
  >(
    parameterObject: T
  ) => {
    let currentSearch = history.location.search;
    let searchObject: Record<string, string> = {};

    if (currentSearch.length > 1) {
      currentSearch = currentSearch.substring(1);
      currentSearch.split('&').forEach(search => {
        const [key, value] = search.split('=');
        if (key && value) {
          searchObject[key] = value;
        }
      });
    }

    searchObject = Object.assign(searchObject, parameterObject);

    return Object.entries(searchObject)
      .reduce(
        (searchString, [key, value]) => `${searchString}&${key}=${value}`,
        ''
      )
      .replace(/^(\?|&)+/g, '');
  };

  private static methodRequiresCSRF = (value?: string): boolean => {
    const method = value?.toLocaleLowerCase();
    return (
      !!method && ['post', 'put', 'delete', 'patch'].some(x => x === method)
    );
  };

  private static getCSRFToken = () =>
    localStorage.getItem(HttpBase.csrfStorageKey);

  private static setCSRFToken = (token: string) => {
    localStorage.setItem(HttpBase.csrfStorageKey, token);
  };

  public option = async <
    T = any,
    C extends ExtendedAxiosRequestConfig = ExtendedAxiosRequestConfig
  >(
    url: string,
    config: C
  ): Promise<T> => {
    const URL = stitchUrl(url, config?.pathParams);
    const response = (await this.axios.options(URL, config)) || {
      headers: null
    };
    return response.headers as T;
  };

  public get = async <
    T = any,
    C extends ExtendedAxiosRequestConfig = ExtendedAxiosRequestConfig
  >(
    url: string,
    config?: C
  ): Promise<T> => {
    const URL = stitchUrl(url, config?.pathParams);
    const response = (await this.axios.get<T>(URL, config)) || {
      data: undefined
    };
    return response.data;
  };

  public post = async <
    T = any,
    C extends ExtendedAxiosRequestConfig = ExtendedAxiosRequestConfig
  >(
    url: string,
    config?: C
  ): Promise<T> => {
    const URL = stitchUrl(url, config?.pathParams);
    let payload = {};

    if (config && config.data) {
      payload = config.data;
      delete config.data;
    }

    const response = (await this.axios.post<T>(URL, payload, config)) || {
      data: undefined
    };
    return response.data;
  };

  public put = async <
    T = any,
    C extends ExtendedAxiosRequestConfig = ExtendedAxiosRequestConfig
  >(
    url: string,
    config?: C
  ): Promise<T> => {
    const URL = stitchUrl(url, config?.pathParams);
    let payload = {};

    if (config && config.data) {
      payload = config.data;
      delete config.data;
    }

    const response = (await this.axios.put(URL, payload, config)) || {
      data: undefined
    };
    return response.data;
  };

  public patch = async <
    T = any,
    C extends ExtendedAxiosRequestConfig = ExtendedAxiosRequestConfig
  >(
    url: string,
    config?: C
  ): Promise<T> => {
    const URL = stitchUrl(url, config?.pathParams);
    let data = {};

    if (config && config.data) {
      data = config.data;
      delete config.data;
    }

    const response = (await this.axios.patch(URL, data, config)) || {
      data: undefined
    };
    return response.data;
  };

  public delete = async <
    T = any,
    C extends ExtendedAxiosRequestConfig = ExtendedAxiosRequestConfig
  >(
    url: string,
    config?: C
  ): Promise<T> => {
    const URL = stitchUrl(url, config?.pathParams);
    const response = (await this.axios.delete(URL, config)) || {
      data: undefined
    };
    return response.data;
  };

  public listAll = async <
    T = any,
    P = any,
    ListPayload extends { content: T[]; totalPages: number } = {
      content: T[];
      totalPages: number;
    }
  >(
    url: string,
    params?: P
  ) => {
    const { content, totalPages } = (await this.get<ListPayload>(url, {
      params: { ...params, page: 1, size: 100 }
    } as ExtendedAxiosRequestConfig)) ?? { content: [], totalPages: 0 };

    const restOfPages = [];

    if (totalPages > 1) {
      for (let page = 2; page <= totalPages; page += 1) {
        restOfPages.push(
          this.get<ListPayload>(url, {
            params: { ...params, size: 100, page }
          } as ExtendedAxiosRequestConfig)
        );
      }
    }
    return (await Promise.all(restOfPages)).reduce(
      (list, page) => [...list, ...page.content],
      content
    );
  };

  // Axios Interceptors
  private requestInterceptor: HTTPRequestInterceptor = config => {
    const token = HttpBase.getCSRFToken();
    const { method } = config;

    config.withCredentials = true;
    config.validateStatus = status => {
      if (status >= 200 && status < 300) {
        return true;
      }
      return false;
    };

    if (token && HttpBase.methodRequiresCSRF(method)) {
      config.headers.set('x-csrf-token', token);
    }

    let localConfig = config;

    this._callbacks.requests.forEach(interceptor => {
      localConfig = interceptor(localConfig);
    });

    return localConfig;
  };

  private responseInterceptor: HTTPResponseInterceptor = response => {
    const { headers } = response;

    const token =
      headers?.['x-csrf-token'] ?? headers?.['X-CSRF-TOKEN'] ?? null;

    token && HttpBase.setCSRFToken(token);

    let localResponse = response;

    this._callbacks.responses.forEach(interceptor => {
      localResponse = interceptor(localResponse);
    });

    return localResponse;
  };

  private errorHandler = (error: any) => {
    if (error.request) {
      return this.handleRequestError(error);
    }
    return Promise.reject(error);
  };

  private handleRequestError = (error: any) => {
    try {
      const response = JSON.parse(error.request.response);
      const {
        request: { status }
      } = error;
      const exception = contourException.parse(response, status);

      this._callbacks.errors.forEach(interceptor => {
        interceptor(error, exception);
      });

      return Promise.reject(exception);
    } catch (e) {
      return Promise.reject(error);
    }
  };
}

export default HttpBase.instance;
