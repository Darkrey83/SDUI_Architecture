
import AsyncStorage from '@react-native-async-storage/async-storage';

export var timestampForBottomModal = "timestampForBottomModal";
export var timestampForInsideBrowser = "timestampForInsideBrowser";


export const storeTimestampForBottomModal = async () => {
    try {
        const timestamp = Date.now();
        await AsyncStorage.setItem(timestampForBottomModal, timestamp.toString());
        // console.log('bottom modal Timestamp stored successfully.', timestamp.toString());
    } catch (error) {
        // console.log('Error storing bottom modal timestamp:', error);
    }
};

export const getStoredTimestampForBottomModal = async () => {
    try {
        const storedTimestamp = await AsyncStorage.getItem(timestampForBottomModal);
        // console.log('storedTimestamp:::::', parseInt(storedTimestamp, 10));
        return parseInt(storedTimestamp, 10);
    } catch (error) {
        // console.log('Error retrieving stored bottom modal timestamp:', error);
        return null;
    }
};

export const checkIf24HoursPassedForBottomModal = async () => {
    return new Promise(async (resolve, reject) => {
        const storedTimestamp = await getStoredTimestampForBottomModal();

        if (storedTimestamp) {
            const currentTime = Date.now();
            const elapsedTime = currentTime - storedTimestamp;
            const hoursPassed = elapsedTime / (1000 * 60 * 60); // Convert milliseconds to hours

            if (hoursPassed >= 24) {
                // console.log('24 hours have passed.');
                resolve("true");
            } else {
                // console.log('Less than 24 hours have passed.');
                resolve("false");
            }
        } else {
            // console.log('No stored bottom modal timestamp found.');
            resolve("empty");
        }
    });
};


export const storeTimestampForInsideBrowser = async () => {
    try {
        const timestamp = Date.now();
        await AsyncStorage.setItem(timestampForInsideBrowser, timestamp.toString());
        // console.log('Timestamp stored successfully.', timestamp.toString());
    } catch (error) {
        // console.log('Error storing timestamp:', error);
    }
};

export const getStoredTimestampForInsideBrowser = async () => {
    try {
        const storedTimestamp = await AsyncStorage.getItem(timestampForInsideBrowser);
        // // console.log('storedTimestamp:::::', parseInt(storedTimestamp, 10));
        return parseInt(storedTimestamp, 10);
    } catch (error) {
        // console.log('Error retrieving stored timestamp:', error);
        return null;
    }
};

export const checkIf24HoursPassedForInsideBrowser = async () => {
    return new Promise(async (resolve, reject) => {
        const storedTimestamp = await getStoredTimestampForInsideBrowser();

        if (storedTimestamp) {
            const currentTime = Date.now();
            const elapsedTime = currentTime - storedTimestamp;
            const hoursPassed = elapsedTime / (1000 * 60 * 60); // Convert milliseconds to hours

            if (hoursPassed >= 24) {
                // console.log('24 hours have passed.');
                resolve("true");
            } else {
                // console.log('Less than 24 hours have passed.');
                resolve("false");
            }
        } else {
            // console.log('No stored timestamp found.');
            resolve("empty");
        }
    });
};