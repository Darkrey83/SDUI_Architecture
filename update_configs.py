#!/usr/bin/env python3
import json
import os
import shutil
import logging
import re
import argparse
import plistlib

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def update_ios_config():
    logging.info('Updating iOS configuration for all targets')
    targets = ['MyLOFT', 'MyLOFT Share', 'MyLOFT VPN', 'AddLink']  # List your targets here
    for target in targets:
        # Ensure the path is properly quoted to handle spaces
        # info_plist_path = f"ios/{target}/Info.plist"
        if target == "AddLink":
            appGroupTarget = "AddLink"
        elif target == "MyLOFT Share":
            appGroupTarget = "MyLOFT Share"
        elif target == "MyLOFT VPN":
            appGroupTarget = "MyLOFT_VPN"
        else: 
            appGroupTarget = "MyLOFT"
        
        # Update entitlements file
        entitlements_path = f"ios/{target}/{appGroupTarget}.entitlements"
        if os.path.exists(entitlements_path):
            # Read the current entitlements
            with open(entitlements_path, 'rb') as file:
                entitlements = plistlib.load(file)

            # Get the app groups from the config
            appGroupMyloft=os.getenv("APP_GROUP_MYLOFT")
            appGroupShare=os.getenv("APP_GROUP_SHARE")
            app_groups = [appGroupMyloft,appGroupShare]
            logging.info(f'App Groups to add: {app_groups} and {entitlements}')

            # Update the app groups in the entitlements
            if 'com.apple.security.application-groups' in entitlements:
                # Remove existing app groups
                del entitlements['com.apple.security.application-groups']
                logging.info('Removed existing App Groups array')

            # Add the new app groups
            entitlements['com.apple.security.application-groups'] = [
                app_group for app_group in app_groups if app_group.startswith('group.')
            ]
            logging.info(f'Updated App Group IDs: {entitlements["com.apple.security.application-groups"]}')

            # Update associated domains
            deeplinkUrl = os.getenv("DEEPLINK_URL")
            associated_domains = deeplinkUrl.split(',')
            logging.info(f'====== Associated Domains: {associated_domains}')
            if 'com.apple.developer.associated-domains' in entitlements:
                del entitlements['com.apple.developer.associated-domains']
                logging.info('Removed existing Associated Domains array')

                entitlements['com.apple.developer.associated-domains'] = [
                    f"applinks:{domain}" for domain in associated_domains if domain.strip()
                ]
                logging.info(f'Updated Associated Domains: {entitlements["com.apple.developer.associated-domains"]}')

            # Write back updated entitlements
            with open(entitlements_path, 'wb') as file:
                plistlib.dump(entitlements, file)
            
            logging.info(f'Updated entitlements for target {target}')
        else:
            logging.warning(f'Entitlements file for {target} not found')

def update_android_config():
    logging.info('Updating Android configuration')

    # # Update bundle ID
    # bundleid = os.getenv("BUNDLE_ID_ANDROID")
    # os.system(f"sed -i '' 's/applicationId .*/applicationId \"{bundleid}\"/' android/app/build.gradle")
    # logging.info('Updated Android bundle ID')

    # Update app name in strings.xml
    strings_xml_path = 'android/app/src/main/res/values/strings.xml'
    with open(strings_xml_path, 'r') as file:
        strings_xml_content = file.read()
    new_app_name = os.getenv("APP_NAME")
    strings_xml_content = re.sub(r'(<string name="app_name">)[^<]*(</string>)', rf'\1{new_app_name}\2', strings_xml_content)
    with open(strings_xml_path, 'w') as file:
        file.write(strings_xml_content)
    logging.info('Updated app name in strings.xml')

def replace_ios_appicon_set(app_folder):
    logging.info('Replacing AppIcon.appiconset folder')
    src_appicon_path1 = os.path.join(app_folder, 'icons/ios/AppIcon.appiconset')
    src_appicon_path2 = os.path.join(app_folder, 'icons/ios/myloft-word.imageset')
    src_appicon_path3 = os.path.join(app_folder, 'icons/ios/myloft.imageset')
    src_appicon_path4 = os.path.join(app_folder, 'icons/ios/icon_share_myloft.imageset')
    src_appicon_path5 = os.path.join(app_folder, 'icons/ios/icon_share_ext_button.imageset')
  
    dest_appicon_path1 = 'ios/MyLOFT/Images.xcassets/AppIcon.appiconset'
    dest_appicon_path2 = 'ios/MyLOFT/Images.xcassets/myloft-word.imageset'
    dest_appicon_path3 = 'ios/MyLOFT/Images.xcassets/MLPDFViewer/myloft.imageset'
    dest_appicon_path4 = 'ios/MyLOFT/Images.xcassets/icon_share_myloft.imageset'
    dest_appicon_path5 = 'ios/MyLOFT/Images.xcassets/icon_share_ext_button.imageset'


    if os.path.exists(dest_appicon_path1):
        shutil.rmtree(dest_appicon_path1)
    shutil.copytree(src_appicon_path1, dest_appicon_path1)
    logging.info(f'Replaced AppIcon.appiconset with the folder from {src_appicon_path1}')

    if os.path.exists(src_appicon_path2):
        shutil.rmtree(dest_appicon_path2)
    shutil.copytree(src_appicon_path2, dest_appicon_path2)
    logging.info(f'Replaced AppIcon.appiconset with the folder from {src_appicon_path2}')

    if os.path.exists(src_appicon_path3):
        shutil.rmtree(dest_appicon_path3)
    shutil.copytree(src_appicon_path3, dest_appicon_path3)
    logging.info(f'Replaced AppIcon.appiconset with the folder from {src_appicon_path3}')

    if os.path.exists(src_appicon_path4):
        shutil.rmtree(dest_appicon_path4)
    shutil.copytree(src_appicon_path4, dest_appicon_path4)
    logging.info(f'Replaced AppIcon.appiconset with the folder from {src_appicon_path4}')

    if os.path.exists(src_appicon_path5):
        shutil.rmtree(dest_appicon_path5)
    shutil.copytree(src_appicon_path5, dest_appicon_path5)
    logging.info(f'Replaced AppIcon.appiconset with the folder from {src_appicon_path5}')

def replace_android_app_icons(app_folder):
    logging.info('Replacing Android app icon folders')
    mipmap_folders = ['mipmap-hdpi', 'mipmap-mdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi', 'drawable-port-hdpi', 'drawable-port-ldpi', 'drawable-port-mdpi', 'drawable-port-xhdpi', 'drawable-port-xxhdpi', 'drawable-port-xxxhdpi','drawable-land-hdpi', 'drawable-land-ldpi', 'drawable-land-mdpi', 'drawable-land-xhdpi', 'drawable-land-xxhdpi', 'drawable-land-xxxhdpi']

    for folder in mipmap_folders:
        src_icon_path = os.path.join(app_folder, f'icons/android/{folder}')
        dest_icon_path = f'android/app/src/main/res/{folder}'

        if os.path.exists(dest_icon_path):
            shutil.rmtree(dest_icon_path)

        shutil.copytree(src_icon_path, dest_icon_path)

        logging.info(f'Replaced {folder} with the folder from {src_icon_path}')

    # Paths to the source and destination folders
    source_folder = os.path.join(app_folder, f'icons/common') # Replace with your source folder path
    destination_folder = './src/images/' # Replace with your destination folder path

    # Base name of the image (without resolution suffix)
    image_base_name = "img_logo"  # Replace with your image base name (e.g., "icon")

    # File extensions for normal, @2x, and @3x resolutions
    resolutions = [""]
    file_extension = ".webp"  # Replace with your file extension, e.g., ".jpg", ".png"

    # Iterate over each resolution and copy the files
    for resolution in resolutions:
        # Construct the file names
        file_name = f"{image_base_name}{resolution}{file_extension}"
        source_path = os.path.join(source_folder, file_name)
        destination_path = os.path.join(destination_folder, file_name)
        
        try:
            # Copy the file
            shutil.copy(source_path, destination_path)
            print(f"Copied '{file_name}' to '{destination_folder}'.")
        except FileNotFoundError:
            print(f"File '{file_name}' not found in source folder '{source_folder}'. Skipping.")
        except Exception as e:
            print(f"An error occurred while copying '{file_name}': {e}")

def replace_appicon_set(app_folder):
    replace_ios_appicon_set(app_folder)
    replace_android_app_icons(app_folder)

def copy_env_file(app_folder, env):
    env_file = f'.env.{env}'
    src_env_path = os.path.join(app_folder, f'envs/{env_file}')
    dest_env_path = '.env'
    dest_env_path2 = '.env.'+env

    if not os.path.exists(src_env_path):
        raise ValueError(f'Environment file {src_env_path} does not exist')

    logging.info(f'Copying {src_env_path} to {dest_env_path} and to {dest_env_path2}')
    shutil.copyfile(src_env_path, dest_env_path)
    shutil.copyfile(src_env_path, dest_env_path2)
    logging.info(f'Copied {env_file} to project root as .env')

    with open(dest_env_path) as f:
        for line in f:
            # Skip comments and empty lines
            if line.strip() and not line.startswith("#"):
                key, value = line.strip().split("=", 1)
                os.environ[key] = value

def replace_ios_splashscreen(app_folder):
    logging.info('Replacing Splash screen image')
    src_appicon_path1 = os.path.join(app_folder, 'icons/ios/screen.png')
    src_appicon_path2 = os.path.join(app_folder, 'icons/ios/img-splash-ml@2x.png')
    src_appicon_path3 = os.path.join(app_folder, 'icons/ios/img-splash-ml@3x.png')
    src_appicon_path4 = os.path.join(app_folder, 'icons/ios/img-logo-ml@1x.png')
    src_appicon_path5 = os.path.join(app_folder, 'icons/ios/img-logo-ml@2x.png')
    src_appicon_path6 = os.path.join(app_folder, 'icons/ios/img-logo-ml@3x.png')
    src_appicon_path7 = os.path.join(app_folder, 'icons/ios/img-poweredby.png')
    src_appicon_path8 = os.path.join(app_folder, 'icons/ios/img-poweredby@2x.png')
    src_appicon_path9 = os.path.join(app_folder, 'icons/ios/img-poweredby@3x.png')
    dest_appicon_path1 = 'ios/MyLOFT/Images.xcassets/splash_bg.imageset/screen.png'
    dest_appicon_path2 = 'ios/MyLOFT/Images.xcassets/splash_bg.imageset/img-splash-ml@2x.png'
    dest_appicon_path3 = 'ios/MyLOFT/Images.xcassets/splash_bg.imageset/img-splash-ml@3x.png'
    dest_appicon_path4 = 'ios/MyLOFT/Images.xcassets/icon_myloft_logo.imageset/img-logo-ml@1x.png'
    dest_appicon_path5 = 'ios/MyLOFT/Images.xcassets/icon_myloft_logo.imageset/img-logo-ml@2x.png'
    dest_appicon_path6 = 'ios/MyLOFT/Images.xcassets/icon_myloft_logo.imageset/img-logo-ml@3x.png'
    dest_appicon_path7 = 'ios/MyLOFT/Images.xcassets/img_poweredby.imageset/img-poweredby.png'
    dest_appicon_path8 = 'ios/MyLOFT/Images.xcassets/img_poweredby.imageset/img-poweredby@2x.png'
    dest_appicon_path9 = 'ios/MyLOFT/Images.xcassets/img_poweredby.imageset/img-poweredby@3x.png'

    shutil.copyfile(src_appicon_path1, dest_appicon_path1)
    shutil.copyfile(src_appicon_path2, dest_appicon_path2)
    shutil.copyfile(src_appicon_path3, dest_appicon_path3)
    shutil.copyfile(src_appicon_path4, dest_appicon_path4)
    shutil.copyfile(src_appicon_path5, dest_appicon_path5)
    shutil.copyfile(src_appicon_path6, dest_appicon_path6)
    shutil.copyfile(src_appicon_path7, dest_appicon_path7)
    shutil.copyfile(src_appicon_path8, dest_appicon_path8)
    shutil.copyfile(src_appicon_path9, dest_appicon_path9)

    # logging.info(f'Replaced Splash screen image with the image from {src_appicon_path}')

def update_app_name_android():
    # File path to strings.xml
    file_path = "./android/app/src/main/res/values/strings.xml"
    
    new_app_name = os.getenv("APP_NAME")
    with open(file_path, "r", encoding="utf-8") as file:
        content = file.read()

    # Dynamically fetch the old app name using regex
    match = re.search(r'<string name="app_name">(.*?)</string>', content)
    if not match:
        raise ValueError("Could not find the 'app_name' in the file.")

    old_name = match.group(1)  # Extract the old name from the file
    print(f"Old app name found: {old_name}")

    # Replace the old app name with the new app name
    updated_content = re.sub(rf'<string name="app_name">{re.escape(old_name)}</string>',
                             f'<string name="app_name">{new_app_name}</string>',
                             content)
    
    match_add_to_app = re.search(r'<string name="add_to_app">(.*?)</string>', updated_content)
    if not match_add_to_app:
        raise ValueError("Could not find the 'add_to_app' in the file.")

    old_add_to_app = match_add_to_app.group(1)  # Extract the old add_to_app value
    print(f"Old 'add_to_app' value found: {old_add_to_app}")

    updated_content = re.sub(rf'<string name="add_to_app">{re.escape(old_add_to_app)}</string>',
                             f'<string name="add_to_app">Add to {new_app_name}</string>',
                             updated_content)

    # Write the updated content back to the file
    with open(file_path, "w", encoding="utf-8") as file:
        file.write(updated_content)

    print(f"App name updated from '{old_name}' to '{new_app_name}' in {file_path}")

def replace_fully_in_pbxproj():

    file_path = "./ios/MyLOFT.xcodeproj/project.pbxproj"
    target = os.getenv("BUNDLE_ID_IOS")
    """
    Replaces the full 'com.eclat.ios.*' string with the given target,
    except for entries containing 'MyLOFT', 'MyLOFT-VPN', or 'AddLink'.
    
    :param file_path: Path to the pbxproj file
    :param target: The string to fully replace 'com.eclat.ios.*' with
    """
    try:
        # Read the content of the file
        with open(file_path, 'r') as file:
            content = file.read()
        
        # Define the regex pattern
        # Matches 'com.eclat.ios.*' except exclusions
        pattern = r"(com\.eclat\.ios\.(?!MyLOFT|MyLOFT-VPN|AddLink)[a-zA-Z0-9_-]+)"
        
        # Replacement function to replace the full string with the target
        def replacement(match):
            return target
        
        # Replace using the regex
        updated_content = re.sub(pattern, replacement, content)
        
        # Write the updated content back to the file
        with open(file_path, 'w') as file:
            file.write(updated_content)
        
        print(f"Replaced 'com.eclat.ios.*' with '{target}' successfully in {file_path}")
    
    except FileNotFoundError:
        print(f"Error: File not found at {file_path}")
    except Exception as e:
        print(f"An error occurred: {e}")

def main(app, config):
    app_folder = os.path.join('apps', app)
 
    copy_env_file(app_folder, config)
    update_app_name_android()
    update_ios_config()
    update_android_config()
    replace_appicon_set(app_folder)
    replace_ios_splashscreen(app_folder)
    replace_fully_in_pbxproj()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Update app configurations.')
    parser.add_argument('--app', '-a', type=str, help='App name to update configurations for.')
    parser.add_argument('--config', '-c', type=str, help='Provide Env config name')
    args = parser.parse_args()

    if not args.app:
        args.app = input('Please enter the app name: ').strip()

    if not args.app:
        raise ValueError('App name cannot be empty')

    if not args.config:
        args.config = input('Please enter the enc config: ').strip()

    if not args.config:
        raise ValueError('Env config cannot be empty')

    main(args.app, args.config)