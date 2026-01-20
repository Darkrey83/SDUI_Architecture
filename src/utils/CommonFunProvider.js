import EStyleSheet from 'react-native-extended-stylesheet';
import * as varProvider from '../utils/VarProvider'
import { translate } from '../locales/i18n';
export const extractValue = (url) => {
    try {
        // Split the URL into two parts: before and after '?url='
        const [initialPart, urlParamPart] = url.split('?url=');

        // Extract the 'instituteId' from the initial part
        const instituteMatch = initialPart.match(/institute\/([^/]+)/);
        const instituteId = instituteMatch ? instituteMatch[1] : null;

        // Check if the initial part includes /bp or /bs
        const includesBp = initialPart.includes('/bp');
        const includesBs = initialPart.includes('/bs');

        // The 'urlParamPart' is the part after '?url='
        // Decode the 'urlParamPart' to get the original URL
        const extractedUrl = urlParamPart && decodeURIComponent(urlParamPart) ? decodeURIComponent(urlParamPart) : decodeURIComponent(url);

        return { instituteId, includesBp, includesBs, extractedUrl };
    } catch (error) {
        // console.log('extractValue error:===>', error);
    }
};

export const getStatusColor = () => {
    switch (varProvider.currentUserStatus) {
        case "APPROVED":
            return EStyleSheet.value('$membershipstatus2');
        case "PENDING":
            return EStyleSheet.value('$membershipstatus2');
        case "REJECTED":
            return EStyleSheet.value('$membershipstatus3');
        case "ARCHIVED":
            return EStyleSheet.value('$membershipstatus3');
        case "BLOCKED":
            return EStyleSheet.value('$membershipstatus3');
        case "EXPIRED":
            return EStyleSheet.value('$membershipstatus3');
        default:
            return EStyleSheet.value('$membershipstatus2');
    }
};


// export const getUserStatusText = () => {
//     switch (varProvider.currentUserStatus) {
//         case "APPROVED":
//             let remainingMembershipDays = homeProvider.checkRemainingMembershipDays(membershipExpiryDate);
//             if (remainingMembershipDays < 24) {
//                 return translate("MEMBERSHIP_EXPIRING_SOON");
//             } else
//                 return translate("APPROVED");
//         case "PENDING":
//             return translate("PENDING");
//         case "REJECTED":
//             return translate("REJECTED");
//         case "EXPIRED":
//             return translate("EXPIRED");
//         case "ARCHIVED":
//             return translate("ARCHIVED");
//         case "BLOCKED":
//             return translate("BLOCKED");
//         default:
//             return translate("APPROVED");
//     }
// };


export const SortByName = (a, b) => {
    var aName = a.instituteName.toLowerCase();
    var bName = b.instituteName.toLowerCase();
    if (aName < bName)
        return -1;
    if (aName > bName)
        return 1;
    return 0;
}

export const readableDateFormat = (isoDate) => {
    let jsDate = new Date(isoDate);
    let monthNames = ["Jan", "Feb", "Mar",
        "Apr", "May", "Jun",
        "Jul", "Aug", "Sep",
        "Oct", "Nov", "Dec"];

    let day = jsDate.getDate();
    let doubleDigitDay = day < 10 ? '0' + day : day;
    let monthIndex = jsDate.getMonth();
    let year = jsDate.getFullYear();
    return "" + doubleDigitDay + " " + monthNames[monthIndex] + ", " + year;
}


export const gettProfileStatusText = (status) => {
    switch (status) {
        case "APPROVED":
            return translate("APPROVED");
        case "PENDING":
            return translate("PENDING");
        case "REJECTED":
            return translate("REJECTED");
        case "ARCHIVED":
            return translate("ARCHIVED");
        case "BLOCKED":
            return translate("BLOCKED");
        default:
            return translate("APPROVED");
    }
};

export const getProfileStatusColor = (status) => {
    switch (status) {
        case "APPROVED":
            return EStyleSheet.value('$membershipstatus1');
        case "PENDING":
            return EStyleSheet.value('$membershipstatus2');
        case "REJECTED":
            return EStyleSheet.value('$membershipstatus3');
        case "ARCHIVED":
            return EStyleSheet.value('$membershipstatus3');
        case "BLOCKED":
            return EStyleSheet.value('$membershipstatus3');
        default:
            return EStyleSheet.value('$membershipstatus1');
    }
};