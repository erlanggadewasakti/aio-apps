import React, { createContext, useEffect, useReducer } from 'react';

// project imports
import Loader from 'components/Loader';

// utils
import { setSession } from 'utils/auth';
import { decodeJWTPayload, generateLocalJWT, isTokenExpired, verifyLocalCredentials } from 'utils/localAuth';

// types
import { AuthActionProps, AuthProps, JWTContextType, UserProfile } from 'types/auth';

// constant
const initialState: AuthProps = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

const verifyToken = (serviceToken: string) => {
  if (!serviceToken) {
    return false;
  }
  return !isTokenExpired(serviceToken);
};

const authReducer = (state: AuthProps, action: AuthActionProps) => {
  switch (action.type) {
    case 'LOGIN': {
      const { user } = action.payload!;
      return {
        ...state,
        isLoggedIn: true,
        isInitialized: true,
        user
      };
    }
    case 'LOGOUT': {
      return {
        ...state,
        isInitialized: true,
        isLoggedIn: false,
        user: null
      };
    }
    case 'INITIALIZED': {
      const { isLoggedIn, user } = action.payload!;
      return {
        ...state,
        isLoggedIn,
        isInitialized: true,
        user
      };
    }
    default:
      return state;
  }
};

// ==============================|| JWT CONTEXT & PROVIDER ||============================== //

const JWTContext = createContext<JWTContextType | null>(null);

export const JWTProvider = ({ children }: { children: React.ReactElement }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const init = async () => {
      try {
        const serviceToken = localStorage.getItem('serviceToken');

        if (serviceToken && verifyToken(serviceToken)) {
          setSession(serviceToken);

          // Decode user from token
          const payload = decodeJWTPayload(serviceToken);
          if (payload) {
            const user: UserProfile = {
              sub: payload.sub,
              roles: payload.roles[0],
              name: payload.name
            };

            dispatch({
              type: 'INITIALIZED',
              payload: { isLoggedIn: true, user }
            });
          } else {
            setSession(null);
            dispatch({
              type: 'INITIALIZED',
              payload: { isLoggedIn: false, user: null }
            });
          }
        } else {
          setSession(null);
          dispatch({
            type: 'INITIALIZED',
            payload: { isLoggedIn: false, user: null }
          });
        }
      } catch (err) {
        console.error(err);
        dispatch({
          type: 'INITIALIZED',
          payload: { isLoggedIn: false, user: null }
        });
      }
    };

    init();
  }, []);

  const login = async (username: string, password: string) => {
    // Verify credentials against .env values
    const isValid = verifyLocalCredentials(username, password);

    if (!isValid) {
      throw new Error('Username atau Password Salah');
    }

    // Generate JWT token locally
    const serviceToken = generateLocalJWT(username);
    setSession(serviceToken);

    // Decode user from token
    const payload = decodeJWTPayload(serviceToken);
    const user: UserProfile = {
      sub: payload!.sub,
      roles: payload!.roles[0],
      name: payload!.name
    };

    dispatch({
      type: 'LOGIN',
      payload: { isLoggedIn: true, user }
    });
  };

  const logout = () => {
    setSession(null);
    dispatch({ type: 'LOGOUT' });
  };

  if (state.isInitialized !== undefined && !state.isInitialized) {
    return <Loader />;
  }

  return <JWTContext value={{ ...state, login, logout }}>{children}</JWTContext>;
};

export default JWTContext;
