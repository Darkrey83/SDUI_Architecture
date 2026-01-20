import { Cite } from '@citation-js/core';
import '@citation-js/plugin-doi';
import '@citation-js/plugin-csl';
import '@citation-js/plugin-ris';
import RNFetchBlob from 'rn-fetch-blob';
import '@citation-js/plugin-bibtex';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { PERMISSIONS, request } from 'react-native-permissions';
import amaCSL from '../utils/csl_styles/american_medical_association';
import mlaCSL from '../utils/csl_styles/modern_language_association';
import chicagoCSL from '../utils/csl_styles/chicago_author_date';
import nlaCSL from '../utils/csl_styles/national_lib_of_medicine';
import acmCSL from '../utils/csl_styles/association_for_computing_machinery';
import acsCSL from '../utils/csl_styles/american_chemical_society';
import turabianCSL from '../utils/csl_styles/turabian';
import abntCSL from '../utils/csl_styles/abnt';
import ieeeCSL from '../utils/csl_styles/ieee';
const { plugins } = require('@citation-js/core')
const config = plugins.config.get('@csl')
import ArticleModule from '../components/ArticleModule';
import { MD5 } from '../utils/MD5';

// Define citation style URLs
const CITATION_STYLES = {
    ama: amaCSL,
    chicago: chicagoCSL,
    mla: mlaCSL,
    nlm: nlaCSL,
    acm: acmCSL,
    acs: acsCSL,
    turabian: turabianCSL,
    abnt: abntCSL,
    ieee: ieeeCSL
};

export const registerAllCSLStyles = async () => {
    try {
        for (const [styleName, cslTemplate] of Object.entries(CITATION_STYLES)) {
            config.templates.add(styleName, cslTemplate)
        }
        // console.log('All CSL styles registered!');
    } catch (error) {
        // console.error('Error registering CSL styles:', error);
    }
};

export const getCitation = async (doi, style) => {
    try {
        // console.log('Fetching citation:', doi, style);

        // Get citation data
        const data = await Cite.async(doi);

        // Use built-in styles directly
        if (['apa', 'harvard1', 'vancouver'].includes(style)) {
            return data.format('bibliography', {
                format: 'text',
                template: style,
                lang: 'en-US',
            });
        }

        return data.format('bibliography', {
            format: 'text',
            template: style,
            lang: 'en-US',
        });

    } catch (error) {
        console.error('Error fetching citation:', error);
        return 'Citation not available';
    }
};

export const exportRIS = async (doi) => {
    try {
        const data = await Cite.async(doi);
        return data.format('ris');
    } catch (error) {
        console.error('Error exporting RIS:', error);
        throw error; // Propagate the error to the caller
    }
};

export const exportAndSaveRIS = async (doi, itemDetail) => {
    try {
        // Generate RIS content
        const risContent = await exportRIS(doi);
        let title = MD5(doi)
        // Define file path
        const { dirs } = RNFetchBlob.fs;
        const fileName = `citation-${title}.ris`;
        let filePath = `${dirs.DownloadDir}/${fileName}`;

        if (Platform.OS === 'ios') {
            filePath = `${dirs.DocumentDir}/${fileName}`;
        }

        // Android: Request write permission
        if (Platform.OS === 'android') {
            await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE)
        }

        // Write RIS content to file
        await RNFetchBlob.fs.writeFile(filePath, risContent, 'utf8');

        return new Promise((resolve, reject) => {
            if (Platform.OS == 'android') {
                ArticleModule.copyFileToDownloadDir(filePath, fileName, 'application/x-research-info-systems')
                    .then((fileData) => {
                        // console.log('copyFileToDownloadDir', fileData.destPath);
                        resolve(fileData.destPath);
                    })
                    .catch((err) => {
                        console.error('Error copying file:', err);
                        reject(err);
                    });
            } else {
                resolve(filePath);
            }
        }).finally(() => {
            if (Platform.OS == 'android') {
                RNFetchBlob.fs.unlink(filePath);
            }
        });
    } catch (error) {
        console.error('Error exporting or saving RIS file:', error);
    }
};


export const exportPlainTextCitation = async (doi, style = 'ama', itemDetail) => {
    try {
        const citationText = await formatCitationText(doi, style);
        let title = MD5(doi)
        const { dirs } = RNFetchBlob.fs;
        const fileName = `citation-${title}.txt`;
        let filePath = `${dirs.DownloadDir}/${fileName}`;

        if (Platform.OS === 'ios') {
            filePath = `${dirs.DocumentDir}/${fileName}`;
        }
        if (Platform.OS === 'android') {
            await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE)
        }

        await RNFetchBlob.fs.writeFile(filePath, citationText, 'utf8');

        return new Promise((resolve, reject) => {
            if (Platform.OS == 'android') {
                ArticleModule.copyFileToDownloadDir(filePath, fileName, 'text/plain')
                    .then((fileData) => {
                        resolve(fileData.destPath);
                    })
                    .catch((err) => {
                        // console.error('Error copying file:', err);
                        reject(err);
                    });
            } else {
                resolve(filePath);
            }
        }).finally(() => {
            if (Platform.OS == 'android') {
                RNFetchBlob.fs.unlink(filePath);
            }
        });

    } catch (error) {
        // console.error('Error exporting citation:', error);
        // throw error;
    }
};


const formatCitationText = async (doi, style = 'ama') => {
    try {
        const data = await Cite.async(doi);
        const citationJSON = data.get()[0];
        // console.log('citationJSON', citationJSON);

        // Helper function to format a field if it exists
        const formatField = (label, value) => {
            if (value) {
                return `${label} : ${value}\n`;
            }
            return ''; // Exclude the field if the value is not available
        };

        // Build the formatted citation dynamically
        let formattedCitation = '';

        formattedCitation += formatField('Title', citationJSON.title);
        formattedCitation += formatField(
            'Author(s)',
            citationJSON.author
                ? citationJSON.author.map(a => `${a.family}, ${a.given}`).join(', ')
                : null
        );
        formattedCitation += formatField('Source', citationJSON.source);
        formattedCitation += formatField('Publication name', citationJSON['container-title']);
        formattedCitation += formatField('Volume', citationJSON.volume);
        formattedCitation += formatField('Issue', citationJSON.issue);
        formattedCitation += formatField('Pages', citationJSON.page);
        formattedCitation += formatField(
            'Start page',
            citationJSON.page ? citationJSON.page.split('-')[0] : null
        );
        formattedCitation += formatField(
            'Date',
            citationJSON.issued ? citationJSON.issued['date-parts'][0].join('/') : null
        );
        formattedCitation += formatField('Language(s)', citationJSON.language || 'English');
        formattedCitation += formatField('Subject(s)', citationJSON.keyword);
        formattedCitation += formatField('pmid', citationJSON.PMID);
        formattedCitation += formatField('doi', citationJSON.DOI);
        formattedCitation += formatField('Publication location', citationJSON.publisher);
        formattedCitation += formatField('Description / abstract', citationJSON.abstract);
        // console.log('formattedCitation', formattedCitation);
        return formattedCitation.trim();
    } catch (error) {
        // console.error('Error formatting citation:', error);
        return 'Citation not available';
    }
};