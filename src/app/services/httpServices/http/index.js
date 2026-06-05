import Axios from 'axios';

/**
 * @class HttpBase
 * @author jackywang@cryptoblk.io
 * @description
 *  This is a Axios wrapper, for Contour project. <br />
 *  The Axios Github: https://github.com/axios/axios
 * @version v0.0.1
 */
export class HttpBase {
  constructor() {
    this.$cache = {};
    this.$axios = Axios.create();
    this.$baseURL = '';
    this.$axios.interceptors.request.use(
      this.beforeRequest.bind(this),
      this.$$errorhandler.bind(this)
    );
    this.$axios.interceptors.response.use(
      this.beforeResponse.bind(this),
      this.$$errorhandler.bind(this)
    );
  }

  /**
   * @description
   *  OPTIONS method
   * @param url {String}
   */
  async option(url, config) {
    let URL = this.$$stitchURL(url, config);
    let response = (await this.$axios.options(URL, config)) || {
      headers: null
    };
    return response.headers;
  }

  /**
   * @description
   *  GET method, wrapper for Axios.get method.
   * @param url {String}
   */
  async get(url, config) {
    let URL = this.$$stitchURL(url, config);
    let response = (await this.$axios.get(URL, config)) || { data: undefined };
    return response.data;
  }

  /**
   * @description
   *  POST method, wrapper for Axios.post method.
   * @param url {string}
   */
  async post(url, config) {
    let URL = this.$$stitchURL(url, config);
    let payload = {};

    if (config && config.data) {
      payload = config.data;
      delete config.data;
    }

    let response = (await this.$axios.post(URL, payload, config)) || {
      data: undefined
    };
    return response.data;
  }

  /**
   * @description
   *  PUT method, wrapper for Axios.put method.
   * @param url {String}
   */
  async put(url, config) {
    let URL = this.$$stitchURL(url, config);
    let payload = {};

    if (config && config.data) {
      payload = config.data;
      delete config.data;
    }

    let response = (await this.$axios.put(URL, payload, config)) || {
      data: undefined
    };
    return response.data;
  }

  /**
   * @description
   *  PATCH method, wrapper for Axios.patch method.
   * @param url {String}
   */
  async patch(url, config) {
    let URL = this.$$stitchURL(url, config);
    let data = {};

    if (config && config.data) {
      data = config.data;
      delete config.data;
    }

    let response = (await this.$axios.patch(URL, data, config)) || {
      data: undefined
    };
    return response.data;
  }

  /**
   * @description
   *  DELETE method, wrapper for Axios.delete method.
   * @param url {String}
   */
  async delete(url, config) {
    let URL = this.$$stitchURL(url, config);
    let response = (await this.$axios.delete(URL, config)) || {
      data: undefined
    };
    return response.data;
  }

  async listAll(url) {
    const res = await this.get(url, { params: { size: 100 } });
    let { content, totalPages } = res;
    if (totalPages > 1) {
      for (let page = 2; page <= totalPages; page++) {
        const nextPage = await this.get(url, { params: { size: 100, page } });
        content = content.concat(nextPage.content);
      }
    }
    return content;
  }

  /**
   * Set basic URL
   * @param url {string}
   */
  setBaseURL(url) {
    this.$axios.defaults.baseURL = url;
    this.$baseURL = url || '';
    return this;
  }

  /**
   * Set Base64-encoded X-VAuthentication header.
   * @param auth {string}
   */
  setXVAuth(auth) {
    this.$axios.defaults.headers.common['X-VAuthentication'] = auth;
    return this;
  }

  /**
   * Set Custom Headers
   * @param headers {any}
   */
  setHeaders(headers) {
    if (
      headers !== null &&
      typeof headers === 'object' &&
      headers instanceof Array !== true
    ) {
      for (let key in headers) {
        this.$axios.defaults.headers.common[key] = headers[key];
        return this;
      }
    }
    return this;
  }

  /**
   * @override
   * @param config {AxiosRequestConfig}
   * @return {AxiosRequestConfig}
   */
  beforeRequest(config) {
    if (config.url && config.method === 'get') {
      const fullURL = config.baseURL + config.url;
      const cached = this.$cache[fullURL];
      if (!cached) return config;

      config.data = cached.data;

      // Set the request adapter to send the cached response and prevent the request from actually running
      config.adapter = () => {
        return Promise.resolve({
          data: cached.data,
          status: cached.status,
          statusText: cached.statusText,
          headers: config.headers,
          config: config,
          request: config
        });
      };
    }
    return config;
  }

  /**
   * @override
   * @param {any}
   */
  onRequestError(error) {
    return Promise.reject(error);
  }

  /**
   * @override
   * @param response {AxiosResponse}
   * @return {AxiosResponse}
   */
  beforeResponse(response) {
    if (
      response &&
      response.config.method === 'get' &&
      response.status === 200 &&
      response.config.url
    ) {
      const url = response.config.url;
      if (/\/[A-F0-9]{64}\([0-9]{1}\)($|\/)/.test(url)) {
        this.$cache[url] = response;
      }
    }
    return response;
  }

  /**
   * @override
   * @param error {any}
   */
  onResponseError(error) {
    return Promise.reject(error);
  }

  /**
   * @override
   * @param error {any}
   */
  onOtherError(error) {
    return Promise.reject(error);
  }

  $$errorhandler(error) {
    if (error.request) {
      return this.onRequestError.call(this, error);
    } else if (error.response) {
      return this.onResponseError.call(this, error);
    } else {
      return this.onOtherError(error);
    }
  }

  $$stitchURL(url, config) {
    let stitchedURL = url;

    if (config && config.pathParams) {
      for (let key in config.pathParams) {
        let lowerCaseKey = key.toLocaleLowerCase();
        stitchedURL = stitchedURL.replace(
          `{{${lowerCaseKey}}}`,
          config.pathParams[key].toString()
        );
      }
    }

    return stitchedURL;
  }
}
