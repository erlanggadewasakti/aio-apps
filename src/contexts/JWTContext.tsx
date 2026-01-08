import React, { createContext, useEffect, useReducer } from 'react';

// third-party
import { jwtDecode } from 'jwt-decode';

// project imports
import Loader from 'components/Loader';

// utils
import { setSession } from 'utils/auth';
import axios from 'utils/axios';

// types
import { AuthActionProps, AuthProps, JWTContextType, UserProfile } from 'types/auth';

// constant
const initialState: AuthProps = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

const verifyToken = (serviceToken: string) => {
  console.log('🚀 ~ verifyToken ~ serviceToken:', serviceToken);
  if (!serviceToken) {
    return false;
  }
  try {
    const decoded: any = jwtDecode(serviceToken);
    console.log('🚀 ~ verifyToken ~ decoded:', decoded);
    return decoded.exp > Date.now() / 1000;
  } catch {
    return false;
  }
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

          // Fetch user profile from /auth/me
          try {
            const response = await axios.get('/auth/me');
            const { data } = response.data;
            const user: UserProfile = {
              sub: data.sub,
              roles: data.roles[0],
              name: data.sub
            };

            dispatch({
              type: 'INITIALIZED',
              payload: { isLoggedIn: true, user }
            });
          } catch (profileError) {
            console.error('Failed to fetch profile:', profileError);
            setSession(null);
            dispatch({
              type: 'INITIALIZED',
              payload: { isLoggedIn: false, user: null }
            });
          }
        } else {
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
    const response = await axios.post('/auth/login', { username, password });
    console.log('🚀 ~ login ~ response:', response.data);

    if (response.data.statusCode == 401) {
      throw new Error('Username atau Password Salah');
    }
    const { data } = response.data;
    const serviceToken = data.token;

    setSession(serviceToken);

    // Fetch user profile after login
    const meResponse = await axios.get('/auth/me');
    const { data: meData } = meResponse.data;
    const roles = meData.roles[0];
    const user: UserProfile = {
      sub: meData.sub,
      roles: roles,
      name: meData.sub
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
