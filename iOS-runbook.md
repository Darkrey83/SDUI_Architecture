# Repo Installation

1. `npm install`
2. `carthage update --platform iOS --no-use-binaries`
3. Update the set Version script as below (Update NEKit's auto versioning script to avoid App store build upload rejection due to invalid version number)
    1. Open `ios/Carthage/Checkouts/NEKit/NEKit.xcodeproj`
    2. Add below script in NEKit > 'NEKit-iOS' target > Build Phases > set version number
    ```
    version_number=`sed -n '/MARKETING_VERSION/{s/MARKETING_VERSION = //;s/;//;s/^[[:space:]]*//;p;q;}' ../../../MyLOFT.xcodeproj/project.pbxproj`
    build_number=`sed -n '/CURRENT_PROJECT_VERSION/{s/CURRENT_PROJECT_VERSION = //;s/;//;s/^[[:space:]]*//;p;q;}' ../../../MyLOFT.xcodeproj/project.pbxproj`
    echo "CFBundleShortVersionString : ${version_number}"
    echo "CFBundleVersion : ${build_number}"

    target_plist="$TARGET_BUILD_DIR/$INFOPLIST_PATH"
    dsym_plist="$DWARF_DSYM_FOLDER_PATH/$DWARF_DSYM_FILE_NAME/Contents/Info.plist"


    for plist in "$target_plist" "$dsym_plist"; do
    if [ -f "$plist" ]; then
        /usr/libexec/PlistBuddy -c "Set :CFBundleVersion $build_number" "$plist"
        /usr/libexec/PlistBuddy -c "Set :CFBundleShortVersionString $version_number" "$plist"
    fi
    done
    ```
4. Build the Cartage checkout again `carthage build --platform iOS --no-use-binaries`
5. Copy `CustomIcons.ttf` to `/node_modules/react-native-vector-icons/Fonts/CustomIcons.ttf`
6. `react-native bundle --entry-file ./index.js --platform ios --bundle-output ios/main.jsbundle --assets-dest ./ios`




1. `rn-fetch-blob` (from `../node_modules/rn-fetch-blob`) was resolved to 0.10.6, which depends on react/core
https://stackoverflow.com/a/60130581/2225439
