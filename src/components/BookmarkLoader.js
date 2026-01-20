import React from "react";
import { View } from "react-native";
import { Placeholder, Fade, PlaceholderMedia } from "rn-placeholder";
import EStyleSheet from 'react-native-extended-stylesheet';
import PropTypes from 'prop-types';

const BookmarkLoader = props => {
  var linkArray = [];
  for (var i = 0; i < props.numberOfLinks; i++) {
    linkArray.push(i);
  }

  return (
    <Placeholder
      Animation={Fade}>
      <View style={styles.loaderView}>
        {linkArray.map((temp, key) =>
        (
          <PlaceholderMedia
            key={key}
            color={EStyleSheet.value("$bg03")}
            size={50}
          >
          </PlaceholderMedia>

        ))
        }
      </View>
    </Placeholder>
  );
};

const styles = EStyleSheet.create({
  loaderView: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  }
});

BookmarkLoader.propTypes = {
  numberOfLinks: PropTypes.number
}

export default BookmarkLoader;