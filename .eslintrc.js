module.exports = {
  extends: [
    'react-app',
    'react-app/jest',
    'plugin:react/recommended',
    'plugin:prettier/recommended',
    'prettier'
  ],
  plugins: ['react', 'prettier', 'react-hooks'],
  settings: {
    'import/resolver': {
      node: {
        moduleDirectory: ['node_modules', 'src/'],
        extensions: ['.ts', '.tsx', '.js', '.jsx']
      },
      typescript: {}
    }
  },
  ignorePatterns: [
    'config',
    'scripts',
    'src/app/**/__tests__/**/*.js',
    'src/app/**/*.test.js'
  ],
  parserOptions: {
    ecmaVersion: 2018,
    sourceType: 'module',
    project: './tsconfig.json',
    babelOptions: {
      presets: [
        ['babel-preset-react-app', false],
        'babel-preset-react-app/prod'
      ]
    }
  },
  overrides: [
    {
      files: ['**/*.js', '**/*.jsx'],
      rules: {
        'prettier/prettier': 1,
        'react/jsx-filename-extension': [
          1,
          { extensions: ['.js', '.jsx', '.ts', '.tsx'] }
        ],
        'react/prop-types': 0,
        'no-underscore-dangle': 0,
        'no-param-reassign': 0,
        'react/display-name': 0,
        'react/no-array-index-key': 0,
        'react/destructuring-assignment': 0,
        'react/jsx-props-no-spreading': 0,
        'react/require-default-props': 0,
        'no-use-before-define': 0,
        'import/named': 0,
        'no-unused-vars': ['error'],
        'import/no-named-as-default': 0,
        'import/prefer-default-export': 0,
        camelcase: 0,
        'consistent-return': 0,
        'func-names': 0,
        'global-require': 0,
        'react-hooks/rules-of-hooks': 'error',
        'default-case': 'off',
        'eqeqeq': 'off',
        'array-callback-return': 'off',
        'jsx-a11y/anchor-is-valid': 'off',
        'react-hooks/exhaustive-deps': 'off',
        'no-useless-constructor': 'off',
        'no-useless-concat': 'off',
        'import/extensions': [
          'error',
          'ignorePackages',
          {
            js: 'never',
            jsx: 'never',
            ts: 'never',
            tsx: 'never'
          }
        ]
      }
    },
    {
      files: ['**/*.ts', '**/*.tsx'], // For TypeScript files
      parserOptions: {
        project: './tsconfig.json'
      },
      plugins: ['react', 'prettier', 'react-hooks', '@typescript-eslint'],
      extends: [
        'airbnb-typescript',
        'plugin:jest/recommended',
        'plugin:@typescript-eslint/recommended',
        'plugin:prettier/recommended',
        'prettier'
      ],
      parser: '@typescript-eslint/parser',
      settings: {
        'import/resolver': {
          node: {
            moduleDirectory: ['node_modules', 'src/'],
            extensions: ['.ts', '.tsx', '.js', '.jsx']
          },
          typescript: {}
        }
      },
      rules: {
        'react/jsx-filename-extension': [
          1,
          { extensions: ['.js', '.jsx', '.ts', '.tsx'] }
        ],
        'import/no-extraneous-dependencies': [
          'error',
          {
            devDependencies: true,
            optionalDependencies: false,
            peerDependencies: false
          }
        ],
        'no-use-before-define': 0,
        'no-param-reassign': 0,
        'react/display-name': 0,
        'react/destructuring-assignment': 0,
        '@typescript-eslint/no-unused-vars': ['error'],
        'react/require-default-props': 0,
        '@typescript-eslint/no-unused-expressions': 0,
        '@typescript-eslint/no-use-before-define': ['error'],
        '@typescript-eslint/no-var-requires': ['warn'],
        '@typescript-eslint/no-empty-function': ['warn'],
        'react/jsx-props-no-spreading': 0,
        'import/prefer-default-export': 0,
        'no-shadow': 'off',
        '@typescript-eslint/no-shadow': ['error'],
        '@typescript-eslint/no-explicit-any': 'off',
        'import/no-anonymous-default-export': 'off',
        '@typescript-eslint/no-non-null-assertion': 'off',
        'import/extensions': [
          'error',
          'ignorePackages',
          {
            js: 'never',
            jsx: 'never',
            ts: 'never',
            tsx: 'never'
          }
        ]
      }
    }
  ]
};
