import React from 'react'
import Spinner from 'react-native-spinkit'
import { moderateScale } from './Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'

const LoadingView = () => {
    return (
        <Spinner size={moderateScale(22)} type="Circle" color={EStyleSheet.value('$secondary')} />
    )
}
export default LoadingView
