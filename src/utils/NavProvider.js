import { CommonActions, StackActions} from '@react-navigation/native';
import * as varProvider from './VarProvider';

export var _navigator;

export function setTopLevelNavigator(navigatorRef) {
  _navigator = navigatorRef;
}

// for navigating to any screen
export function navigate(name, params, key) {
  if (params && params.resetStack) {
    varProvider.isLoggedOut = true
    _navigator.dispatch(
      StackActions.replace('AuthApp')
    );
  }
  _navigator.dispatch(
    CommonActions.navigate({
      name,
      params,
      key
    })
  );
}

// for pushing screen to stack
export function push(name, params, key) {
  _navigator.dispatch(
    CommonActions.push({
      name,
      params,
      key
    })
  );
}