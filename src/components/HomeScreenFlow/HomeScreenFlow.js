import React, { useEffect, useRef, useState } from "react";
import { Platform, Text, View } from "react-native";
import styles from '../HomeScreenFlow/styles';
import { CommonFontStyles } from "../../fonts";
import { translate } from "../../locales/i18n";
import StepIndicator from "../StepIndicator";
import { moderateScale } from "../../utils/Scaling";
import AcceptTerms from "../../screens/AcceptTerms";
import VpnModal from "../VpnModal"
import * as varProvider from '../../utils/VarProvider';
import * as conProvider from '../../utils/ConProvider';
import * as analyticsProvider from '../../utils/AnalyticsProvider';
import AsyncStorage from "@react-native-async-storage/async-storage";
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import * as toastProvider from "../../utils/ToastProvider";
import Toast from 'react-native-toast-message';
import UserCategoryComponenet from "../UserCategoryComponent";
import UsersInterestComponent from "../UsersInterestComponent";
import UsersProfessionComponent from "../UserProfessionComponent";
import { hasDynamicIsland, isTablet } from "react-native-device-info";

var isAnyViewVisible = false;
var currentActiveStep = 0;
const HomeScreenFlow = ({ policyJson, isFromHome, refScreen, isVPNVisible, addVPNPopup, proceedWithVPNPermission, openVpnInfo, closeStepperModal, renderDNSPopup, closePrivateDNSPopup, privateDNSSetting, navigation, isPolicyAccepted, userCategorySaved }) => {
    const [stepCount, setStepperCount] = useState(0)
    const bottomRef = useRef(null);
    const [ucTitle, setUCTitle] = useState(translate("SELECT_UC"))
    const [ucDesc, setUCDesc] = useState(translate("SELECT_UC_DESCRIPTION"))
    const snapPoints = hasDynamicIsland() ? ["93%"] : ["95%"]
    const [lastStep, setIsLastStep] = useState(false)
    const [renderView, showRenderedView] = useState(
        {
            acceptTerms: false,
            userCategorySelection: false,
            selectProfession: false,
            selectSubject: false,
            vpnView: false,
        }
    )
    const openUserCatGuide = (val) => {
        if (val) {
            showRenderedView({ userCategorySelection: true })
        }
        else {
            showRenderedView({ userCategorySelection: false })
        }
    }

    const openAcceptTerm = (val) => {
        if (val) {
            showRenderedView({ acceptTerms: true })
        }
        else {
            showRenderedView({ acceptTerms: false })
        }
    }

    const openVpn = (val) => {
        if (val) {
            showRenderedView({ vpnView: true })
        }
        else {
            showRenderedView({ vpnView: false })
        }
    }
    const openInterest = (val) => {
        if (val) {
            showRenderedView({ selectSubject: true })
        }
        else {
            showRenderedView({ selectSubject: false })
        }
    }
    const openProfession = (val) => {
        if (val) {
            showRenderedView({ selectProfession: true })
        }
        else {
            showRenderedView({ selectProfession: false })
        }
    }

    const modalMappingFlow = {
        "UserCategorySelection": openUserCatGuide,
        "AcceptTerms": openAcceptTerm,
        "VPN": openVpn,
        "SelectProfession": openProfession,
        "SelectSubject": openInterest,
    };
    useEffect(() => {
        async function onStart() {
            let count = 0;
            varProvider.userSteps.map(step => {
                if (step.completed === false) {
                    count++
                }
            })
            setStepperCount(count);

            isAnyViewVisible = false
            currentActiveStep = 0;
            showPopUp()
        } onStart()
    }, [])


    const showPopUp = () => {
        varProvider.userSteps.forEach(step => {
            if (!step.completed && !isAnyViewVisible) {
                if (typeof modalMappingFlow[step.id] !== "undefined") {
                    if (step.id == "SelectProfession") {
                        setUCTitle(translate("SELECT_PROFESSION_HEAD_ONE"))
                        setUCDesc("")
                    } else if (step.id == "SelectSubject") {
                        setUCTitle(translate("SELECT_PROFESSION_HEAD_TWO"))
                        setUCDesc(translate("SELECT_ROLE_HEAD_TWO"))
                    }
                    isAnyViewVisible = true;
                    modalMappingFlow[step.id](true)
                }
            }
        });
    }

    const updateStep = (props) => {
        if (stepCount > 0 && currentActiveStep <= stepCount) {
            // setActiveStep(currentActiveStep + 1)
            currentActiveStep++;
            varProvider.userSteps.map((item, index) => {
                if (item.id == props) {
                    modalMappingFlow[props](false)
                    varProvider.userSteps[index].completed = true
                    const anyNotCompleted = varProvider.userSteps.every(step => step.completed === true);
                    if (anyNotCompleted) {
                        closeStepperModal()
                    } else {
                        if (stepCount > 1) {
                            if ((stepCount - 1) == currentActiveStep) {
                                setIsLastStep(true)
                            } else {
                                setIsLastStep(false)
                            }
                        }
                        isAnyViewVisible = false;
                        showPopUp()
                    }

                }
            })


        }

    }

    function proceedWithVPNPermissionFun() {
        if (Platform.OS == "ios") {
            conProvider.updateProxyDetailsForIos(true);
            varProvider.userSteps[4].completed = true;
            closeStepperModal("addConfig")
        } else {
            // let isVPNConfigAccepted = conProvider.updateProxyDetailsForAndroid(true);
            // if (isVPNConfigAccepted) {
            //     analyticsProvider.logVPNEvent(true);
            //     AsyncStorage.setItem("isVPNLogged", "true");
            // }
        }
    }


    const onModalHideFun = () => {
        if (!privateDNSSetting) {
            proceedWithVPNPermissionFun()
        }
    }

    return (

        <Portal>
            <BottomSheet
                ref={bottomRef}
                style={{ flex: 1 }}
                handleIndicatorStyle={styles.handleIndicatorStyle}
                snapPoints={snapPoints}
                enableDynamicSizing={false}
                backgroundStyle={styles.backgroundStyle}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <View style={[styles.mainView]}>
                    <View style={styles.titleContainer}>
                        {
                            (renderView.acceptTerms || renderView.verifyEmail) &&
                            <><Text style={[CommonFontStyles.header1_bold_new, styles.title]}>{translate("ACCEPT_TITLE")}</Text>
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.description, stepCount == 1 && { marginBottom: moderateScale(24) }]}>{translate("ACCEPT_TEXT_LAST")}</Text></>
                        }
                        {
                            (renderView.userCategorySelection || renderView.selectProfession || renderView.selectSubject) &&
                            <><Text style={[CommonFontStyles.header1_bold_new, styles.title]}>{ucTitle}</Text>
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.description, stepCount == 1 && { marginBottom: moderateScale(16) }]}>{ucDesc}</Text></>
                        }
                        {
                            renderView.vpnView &&
                            (!privateDNSSetting ?
                                <><Text style={[CommonFontStyles.header1_bold_new, styles.title]}>{translate("VPN_CONFIG")}</Text>
                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.description, stepCount == 1 && !isTablet() && { marginBottom: moderateScale(24) }]}>{varProvider.isPrefixAvailable ? translate("VPN_TITLE_PREFIX") : translate("VPN_PERMISSION")}</Text></> :
                                <><Text style={[CommonFontStyles.header1_bold_new, styles.title]}>{translate("PRIVATE_DNS")}</Text>
                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.description]}>{translate("DISABLE_PRIVATE_DNS_HEADER")}</Text></>)


                        }
                    </View>
                    {
                        (stepCount > 1 && !privateDNSSetting) &&
                        <View style={styles.indicatorView}>
                            <StepIndicator
                                currentPosition={currentActiveStep}
                                stepCount={stepCount}
                            />
                            <View style={styles.indicatorBg} />
                        </View>
                    }
                    {
                        privateDNSSetting &&
                        <View style={styles.indicatorView}>
                            <View style={styles.indicatorBg} />
                        </View>
                    }

                    <View style={{ flex: 1, paddingHorizontal: moderateScale(16) }}>
                        {
                            renderView.acceptTerms &&
                            <AcceptTerms
                                policyJson={policyJson}
                                isFromHome={isFromHome}
                                refScreen={refScreen}
                                updateStep={updateStep}
                                navigation={navigation}
                                isPolicyAccepted={() => { isPolicyAccepted() }}
                            />
                        }
                        {
                            renderView.vpnView && !privateDNSSetting &&
                            <VpnModal
                                // isVisible={isVPNVisible}
                                addVPNPopup={addVPNPopup}
                                openVpnInfo={openVpnInfo}
                                proceedWithVPNPermission={() => {
                                    varProvider.VPNShownFirstTime = true
                                    proceedWithVPNPermission(),
                                        onModalHideFun()
                                }}
                                updateStep={updateStep}
                                closeStepperModal={() => {
                                    varProvider.VPNShownFirstTime = true
                                    closeStepperModal()
                                }}
                            />
                        }
                        {
                            privateDNSSetting && renderView.vpnView &&
                            <VpnModal
                                isVisible={true}
                                renderDNSPopup={renderDNSPopup}
                                closePrivateDNSPopup={() => { closePrivateDNSPopup() }} />
                        }

                        {
                            renderView.userCategorySelection &&
                            <UserCategoryComponenet
                                updateStep={updateStep}
                                onUCSuccess={() => { userCategorySaved() }}
                                lastStep={lastStep}
                                isOnlyStep={stepCount == 1 ? true : false}
                            />
                        }
                        {
                            renderView.selectSubject &&
                            <UsersInterestComponent
                                skip={true}
                                showNextText={true}
                                updateStep={updateStep}
                                onUCSuccess={() => {
                                }}
                                showModal={false}
                                lastStep={lastStep}
                                isOnlyStep={stepCount == 1 ? true : false}
                            />
                        }
                        {
                            renderView.selectProfession &&
                            <UsersProfessionComponent
                                skip={true}
                                showNextText={true}
                                updateStep={updateStep}
                                onUCSuccess={() => {
                                }}
                                showModal={false}
                                lastStep={lastStep}
                                isOnlyStep={stepCount == 1 ? true : false}
                            />
                        }
                    </View>

                </View>
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </BottomSheet>

        </Portal>
    )
}
export default HomeScreenFlow;