import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import screenNames from '../config/screenNames';
import * as setProvider from '../utils/SetProvider';
import * as varProvider from '../utils/VarProvider';
import { moderateScale } from '../utils/Scaling';
import EStyleSheet from 'react-native-extended-stylesheet';

const RecentlySavedBottomSheet = forwardRef((props, ref) => {
    const bottomRef = useRef(null);
    useImperativeHandle(ref, () => ({
        current: bottomRef.current
    }));
    const handleOnChange = (index) => {
        let isBottomSheetCollapsed = (index == 1) ? false : true;
        if (index == 1) {
            let dismissObj = {
                screenName: screenNames.Home,
                fromAutoDismiss: true,
            }
            setProvider.onBoardingGuideShown("showSavedArticleList", dismissObj)
        }
        props.isBottomSheetCollapsed(isBottomSheetCollapsed)
    };

    return (
        <BottomSheet
            ref={bottomRef}
            index={0}
            onChange={handleOnChange}
            enableDynamicSizing={false}
            snapPoints={[moderateScale(!props.isFocused && !varProvider.isUniversalSearchActive && props.isScrollable ? 60 : 1, 0.3), '92%']}
            handleIndicatorStyle={styles.bottomIndicatorStyle}
            backgroundStyle={styles.backgroundStyle}
            backdropComponent={(backdropProps) =>
            (
                <BottomSheetBackdrop {...backdropProps} pressBehavior={"collapse"} />
            )}>
            {props.content}
        </BottomSheet>
    )
})

const styles = EStyleSheet.create({
    bottomIndicatorStyle: {
        width: moderateScale(64, 0.3),
        backgroundColor: '$stroke1',
        height: moderateScale(4, 0.3)
    },
    backgroundStyle: {
        backgroundColor: '$white',
        elevation: 20,
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.51,
        shadowRadius: 13.16,
    }
})

export default React.memo(RecentlySavedBottomSheet, (prevProps, nextProps) => {
    // Memoize props to avoid re-renders if props haven't changed
    return (
        prevProps.isScrollable === nextProps.isScrollable &&
        prevProps.isFocused === nextProps.isFocused &&
        prevProps.openUniversalSearch === nextProps.openUniversalSearch &&
        prevProps.data === nextProps.data &&
        prevProps.showSavedArticlesOnboarding === nextProps.showSavedArticlesOnboarding &&
        prevProps.editTitleModal === nextProps.editTitleModal &&
        prevProps.favoriteArticle === nextProps.favoriteArticle &&
        prevProps.markAsRead === nextProps.markAsRead &&
        prevProps.addTagList === nextProps.addTagList &&
        prevProps.callbackCollection === nextProps.callbackCollection &&
        prevProps.articleLoading === nextProps.articleLoading
    );
});