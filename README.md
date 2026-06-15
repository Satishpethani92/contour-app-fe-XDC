# Important

We are in the mid of incremental migration to Typescript. We have deprecated `app` folder and all new codes should be add to `appv2` only.

Below are rules for contributors:

- Only bug fix on `app` folder.
- Only add `.ts, .tsx` under `appv2` folder.
- If your task touched files on both `app` and `appv2`, consider to migrates related code from `app` to `appv2` first.
- Use `styled` instead of `sass`
- `stories` and `style` folders deprecated. Don't add code into it.
- Media files should put under `src/assets` and use webpack to resolve.
- `public/assets` folder deprecated. Don't add media into it.
- Any lint rules changes, please raise and discuss in FE channel.
- Do not use barrel imports in `src/app`.

Note: non-exhaustive rules, please add as needed to help with FE migration.

# Contour

It is the frontend repository for Contour project.

## Runtime environment

node 14

## Setup

1.  Update the user .npmrc registry with azure credentails. Refer section `Setup credentials` at the below url.

- https://dev.azure.com/ContourNetwork/Contour/_packaging?_a=connect&feed=npm-private (Under NPM)

2. Install:

   `npm install`

3. Add the following rows in /etc/hosts

   ```
   127.0.0.1 corp-a.contour.local
   127.0.0.1 corp-b.contour.local
   127.0.0.1 corp-c.contour.local
   127.0.0.1 bank-a.contour.local
   127.0.0.1 bank-b.contour.local
   127.0.0.1 bank-c.contour.local
   127.0.0.1 bank-d.contour.local
   127.0.0.1 bank-e.contour.local
   ```

4. Start dev server with proxy

   `npm start`

   For locally hosted backend, run:

   `npm run start:local-backend`

   Both will run on `0.0.0.0:8081` **without** HTTPS by default

## Development

With `npm start`, you can develop frontend and route all the backend requests to `dev3` at links below.

You can update proxy settings in `webpack.config.local.js`.

- Corp A: http://corp-a.contour.local:8081
- Corp B: http://corp-b.contour.local:8081
- Bank A: http://bank-a.contour.local:8081
- Bank B: http://bank-b.contour.local:8081
- Bank C: http://bank-c.contour.local:8081
- Bank D: http://bank-d.contour.local:8081

### Cli/Env options

| Option               | Type                                       | Description                                                                                |
| -------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| CONTOUR_PROXY_SERVER | `local`, `custom`, or `dev1`, `dev2`, etc. | Sets the initial target for the dev server to proxy Contour's API requests                 |
| LEGACY_PROXY_CONFIG  | `true`, `false`, undefined                 | For fallback purposes, this causes the script to use the old proxy configuration.          |
| CONTOUR_DEBUG_MODE   | `true`, `false`, undefined                 | Enables or disables the overlay to display various dev info such as BE version and commit. |

Using `CONTOUR_PROXY_SERVER` to route to different server.

```
// Mac
CONTOUR_PROXY_SERVER=dev1 npm start

// Windows CMD
set CONTOUR_PROXY_SERVER=dev1 npm start
```

Using `CONTOUR_NODE` to indicates available nodes.

## Docker Development

The project includes Docker support for local development and building artifacts.

### Running Development Server

Use the `docker/run.sh` script to start different Docker development configurations:

```bash
# Start with local backend
./docker/run.sh local

# Start with dev environment (default: dev5)
./docker/run.sh dev
./docker/run.sh dev dev3

# Start with HTTPS enabled
./docker/run.sh https

# Start with specific node configuration
./docker/run.sh node bank-a 8083
```

### Building Artifacts Locally

To build production artifacts in a Docker environment (matching the pipeline build process):

```bash
# Build with default settings (Xalts, debug mode on)
./docker/run.sh build-artifacts

# Build with custom configuration

```
// Mac
CONTOUR_NODE=corp-a,corp-c,bank-a,bank-e npm start

// Windows CMD
set CONTOUR_NODE=corp-a,corp-c,bank-a,bank-e npm start
```

With `npm run start:local-backend`, you can develop frontend and route all the backend requests to `localhost` at links below.

- Corp A: http://corp-a.contour.local:8081
- Corp B: http://corp-b.contour.local:8081
- Bank A: http://bank-a.contour.local:8081
- Bank B: http://bank-b.contour.local:8081
- Bank C: http://bank-c.contour.local:8081
- Bank D: http://bank-d.contour.local:8081

Note:

- modify proxy config under `config/getProxyConfig.js`
- absence of Bank D and different domain name, you may need to add these in the host file as describe in step (2).

### HTTPS support
When connecting to the webservice with secure option enable. We have to use HTTPS protocol.

To be able to deploy with HTTPS, you need to generate a self-signed certificate and key by running `.ssh/generateSslCert.sh` then trust the generated key

Note: after config need to use `https://` instead of `http://` in the URL.

### Additional features

When using the dev build and dev server, navigate to the following url
|URL|Description|
|-|-|
|{host}/\_\_devenv\_\_|Displays the current proxy target|
|{host}/\_\_devenv\_\_/dev{number}|The router will update the dev env proxy target to `dev{number}`, eg. `dev1` or `dev2` or `dev10`, and redirect the browser back to `ui/login`|
|{host}/\_\_devsrc\_\_/{string}|The router will update the dev env source and redirect the browser back to `ui/login`; where `{string}` can be `remote` using the azure instances, `local` for locally hosted nodes, or `custom` for special endpoints. Refer to the files in `devProxy/configs` for details.|

where `{host}` is the local endpoint for the UI files, eg. `http://corp-a.contour.local:8081`

## Code Styles

- Source code will follow industry standards, refer to https://github.com/airbnb/javascript
- Make sure your code is linted when you commit. There's a pre-commit git hook for lint.
- For acronym, such as MFA, DC and DP, keep all letters in the same case, for example, OTPVerificationModal, otpCode.

## Tips

- Don't mutate props directly. It may accidentally mutate parent's state.
- Don't update state in this way.
  ```
  const nextState = this.state.formInput;
  formInput.attachments = someNewFiles;       // you have already updated state at this line.
  this.setState({formInput});                 // this just informs react 'Hey, I just let you know I changed the state. Please re-render for me.'
  ```
  The proper way is to let react **update the state** and re-render for you.
  ```
  this.setState(state => ({
      formInput: {
          ...state.formInput,
          attachments: someNewFiles
      }
  }));
  ```
- From the above 2 tips, try to avoid using functions that mutates input, for example, `_.merge` and `_.assign` without putting a new object in front.
- If you want to merge input into a snapshot, avoid using `_.merge` as array will be merged also. It will overwrite what you removed from the array.

## i18N

- [Script](scripts/i18n.js) to generate the missing i18n translations.

  Run `node scripts/i18n.js`
