import PropTypes from "prop-types";
import * as StandardModule from 'react-native';

// Text.propTypes is deprecated too... react-native-multiple-select uses this as of Jul/18/2022
StandardModule.Text.propTypes = PropTypes.shape(StandardModule.TextStyle);

// Had to use a proxy because ...StandardModule made think react-native that all modules were 
// being used and was triggering some unnecessary validations / native dep checks. 
// This prevents that from happening.
const objProx = new Proxy(StandardModule, {
  get(obj, prop) {
    return StandardModule[prop];
  }
}); 

module.exports = objProx;