import React, { Component } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import PropTypes from 'prop-types';
import styles from '../styles/EmptyScreen';
import { translate } from '../locales/i18n';
import * as varProvider from '../utils/VarProvider';
import { CommonFontStyles } from '../fonts';
import Lottie from 'lottie-react-native';
import HTMLView from 'react-native-htmlview';
import * as chatBotProvider from '../utils/ChatBotProvider';

export default class EmptyScreen extends Component {
    constructor(props) {
        super(props);
        this.state = {};
    }

    openHelp = () => {
        const tempJson = { screenNames: varProvider.activeScreen, userClicked: true };
        chatBotProvider.triggerAIChatBot(tempJson)
    }

    render() {
        var count = 1;
        return (
            <ScrollView bounces={false} contentContainerStyle={this.props.shouldCenter && { flex: 1 }} >
                <View style={styles.mainContainer} >
                    {
                        this.props.imagePath != undefined &&
                        (typeof (this.props.imagePath) !== 'object' ?
                            <View style={styles.logoContainer}>
                                <Image style={styles.logo} source={this.props.imagePath} resizeMode="contain" />
                            </View>
                            : <View style={styles.logoContainer}>
                                <Lottie style={styles.logo} source={this.props.imagePath} autoPlay loop />
                            </View>)
                    }
                    <Text style={[CommonFontStyles.header1_bold, styles.Title]}>{this.props.Title}</Text>
                    {this.props.isLink &&
                        <View style={styles.linkTextContainer}>
                            {this.props.Links.map((subItem, key) =>
                            (
                                <View style={styles.linkTextView}>
                                    <TouchableOpacity activeOpacity={0.5} onPress={subItem.onPressFun}>
                                        <Text style={styles.textLink}> {subItem.name}</Text>
                                    </TouchableOpacity>
                                    <View>
                                        <Text style={styles.textLink}>{count++ < this.props.Links.length ? <Text style={styles.Title}> {translate("OR")}</Text> : <Text style={styles.Title}>.</Text>}</Text>
                                    </View>
                                </View>
                            ))
                            }
                        </View>
                    }
                    {
                        this.props.isFromOpenAccess ?
                            <HTMLView
                                value={this.props.htmlText}
                                stylesheet={styles}
                                onLinkPress={(url) => { this.props.openLink(url) }}
                            />
                            :
                            this.props.subTitle ?
                                <Text Text style={[CommonFontStyles.subTitle2_medium, styles.Text]}>
                                    {`\u2022 ${this.props.subTitle}\n\n \u2022 ${this.props.Text}`}</Text>
                                :
                                <Text Text style={[CommonFontStyles.subTitle2_medium, styles.Text]}>
                                    {this.props.Text}</Text>
                    }
                    <Text style={styles.Text}>{this.props.moreText}</Text>
                    {this.props.isButton &&
                        <TouchableOpacity activeOpacity={0.8} style={styles.button} onPress={this.props.buttonCallback}>
                            <Text style={[CommonFontStyles.header2_semiBold, styles.buttonText]}>{this.props.buttonText}</Text>
                        </TouchableOpacity>
                    }
                    {/* {this.props.navigation &&
                        <View style={styles.supportLinkTextView}>
                            <Text style={styles.Text}>{translate("CONTACT_SUPPORT")}</Text>
                            <TouchableOpacity activeOpacity={0.5} onPress={this.openHelp}>
                                <Text style={styles.supportTextLink}> {translate("CLICK_HERE")}</Text>
                            </TouchableOpacity>
                        </View>
                    } */}
                </View>
            </ScrollView>
        );
    }
}

EmptyScreen.propTypes = {
    imagePath: PropTypes.any,
    Title: PropTypes.string,
    Text: PropTypes.string,
    Links: PropTypes.any,
    moreText: PropTypes.string,
    isButton: PropTypes.bool,
    isLink: PropTypes.bool,
    buttonText: PropTypes.string,
    buttonCallback: PropTypes.func,
    navigation: PropTypes.any
};
