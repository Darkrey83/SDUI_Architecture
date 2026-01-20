package com.eclat.myloft;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;

import androidx.appcompat.app.AppCompatActivity;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.Gravity;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import com.google.gson.Gson;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class TagActivity extends AppCompatActivity {
    private final String TAG = "AddTag";
    private final ExecutorService executorService = Executors.newSingleThreadExecutor();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    EditText editTag;
    CharSequence inputChar = "";
    ArrayList<String> saveTags = new ArrayList<String>();
    ArrayList<String> allSavedTags = new ArrayList<String>();
    String articleId;
    TextView addNewTag;
    ListView allTagList;
    JSONArray allTagJson = new JSONArray();
    LinearLayout layout, greenLayout;
    TextView tagTextView;
    TextView tagDeleteIconButton;
    HorizontalScrollView horizontalScrollView;
    private ProgressBar spinner;
    int idTag = 0;
    Typeface font;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_tag);

        spinner = (ProgressBar) findViewById(R.id.progressBar1);
        spinner.setVisibility(View.VISIBLE);

        editTag = (EditText) findViewById(R.id.editText);
        allTagList = (ListView) findViewById(android.R.id.list);
        addNewTag = (TextView) findViewById(R.id.addNewTag);
        layout = (LinearLayout) findViewById(R.id.linearLayout2);
        horizontalScrollView = (HorizontalScrollView) findViewById(R.id.horizontalScroll);

        List values = new ArrayList();
        ArrayAdapter<String> adapter = new ArrayAdapter<String>(TagActivity.this,
                android.R.layout.simple_list_item_1, values);
        allTagList.setAdapter(adapter);

        font = Typeface.createFromAsset(getAssets(), "fonts/icomoon.ttf");

        prepareTagList();

        editTag.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence charSequence, int i, int i1, int i2) {

            }

            @Override
            public void onTextChanged(CharSequence charSequence, int i, int i1, int i2) {
                ArrayAdapter<String> adapter = (ArrayAdapter<String>) allTagList.getAdapter();
//                adapter.getFilter().filter(charSequence);
                adapter.getFilter().filter(charSequence.toString().trim());
                inputChar = charSequence.toString().trim();
            }

            @Override
            public void afterTextChanged(Editable s) {
                int len = s.length();
                Log.i(TAG, "after text changed: " + s);
                if (len != 0) {
                    String temp = s.toString().trim();
                    if (temp != null && !temp.isEmpty()) {
                        int tempLen = temp.length();
                        addNewTag.setVisibility(View.VISIBLE);
                        addNewTag.setText("add new tag \"" + temp + "\"");
                        if (temp.charAt(tempLen - 1) == ',') {
                            ArrayAdapter<String> adapter = (ArrayAdapter<String>) allTagList.getAdapter();
                            String tagName;
                            tagName = editTag.getText().toString();
                            int tagLen = tagName.length();
                            tagName = tagName.substring(0, tagLen - 1).trim();

                            //Pattern pattern = Pattern.compile("^[ a-zA-Z]*$");
                            Pattern pattern = Pattern.compile("^[^<>={}%*+/\\[\\]\\\u00D7\u00F7\u00B1\u2213]*$");
                            Matcher matcher = pattern.matcher(tagName);
                            if (matcher.find()) {
                                if (!isAlreadyExistInArrayList(tagName, saveTags)) {
                                    saveTags.add(tagName);
                                    editTag.setText("");

                                    String singleItem;
                                    for (int i = 0; i < adapter.getCount(); i++) {
                                        singleItem = adapter.getItem(i);
                                        if (singleItem.equalsIgnoreCase(tagName)) {
                                            allSavedTags.add(singleItem);
                                            adapter.remove(singleItem);
                                            adapter.getFilter().filter(inputChar);
                                            adapter.notifyDataSetChanged();
                                        }
                                    }

                                    greenLayout = new LinearLayout(getApplicationContext());
                                    greenLayout.setOrientation(LinearLayout.HORIZONTAL);

                                    greenLayout.setBackgroundResource(R.drawable.chip_shape);
                                    float scale = getResources().getDisplayMetrics().density;
                                    int dpAsPixels = (int) (6 * scale + 0.5f);
                                    greenLayout.setPadding(dpAsPixels, dpAsPixels, dpAsPixels, dpAsPixels);

                                    greenLayout.setId(idTag + 1);
                                    LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                                            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                                    params.setMargins(0, 0, 20, 0);
                                    greenLayout.setLayoutParams(params);

                                    greenLayout.setGravity(Gravity.CENTER_VERTICAL);

                                    tagTextView = new TextView(getApplicationContext());

                                    tagTextView.setText(tagName);

                                    tagTextView.setTextColor(Color.parseColor("#333333"));


                                    tagTextView.setTextSize(18);

                                    tagTextView.setGravity(Gravity.CENTER_VERTICAL);

                                    tagDeleteIconButton = new TextView(getApplicationContext());
                                    tagDeleteIconButton.setTypeface(font);
                                    tagDeleteIconButton.setText(R.string.icon_close_circle);
                                    tagDeleteIconButton.setTextColor(Color.parseColor("#333333"));
                                    tagDeleteIconButton.setTextSize(18);
                                    tagDeleteIconButton.setGravity(Gravity.CENTER_VERTICAL);
                                    tagDeleteIconButton.setPadding(8, 0, 0, 0);

                                    final int idTagFinal = idTag + 1;
                                    idTag++;

                                    final String tagNameFinal = tagName;

                                    tagDeleteIconButton.setOnClickListener(new View.OnClickListener() {
                                        @Override
                                        public void onClick(View v) {
                                            saveTags.remove(tagNameFinal);
                                            if (isAlreadyExistInArrayList(tagNameFinal, allSavedTags)) {
                                                allSavedTags.remove(tagNameFinal);
                                                ArrayAdapter<String> adapter = (ArrayAdapter<String>) allTagList.getAdapter();
                                                adapter.add(tagNameFinal);

                                                adapter.sort(new MyComparator());

                                                adapter.getFilter().filter(inputChar);
                                                adapter.notifyDataSetChanged();
                                            }

                                            LinearLayout tempGreenLayout = (LinearLayout) findViewById(idTagFinal);

                                            layout.removeView(tempGreenLayout);
                                            if (saveTags.size() == 0)
                                                horizontalScrollView.setVisibility(View.GONE);
                                        }
                                    });

                                    editTag.setText("");
                                    addNewTag.setVisibility(View.GONE);
                                    addNewTag.setText("");

                                    horizontalScrollView.setVisibility(View.VISIBLE);
                                    greenLayout.addView(tagTextView);
                                    greenLayout.addView(tagDeleteIconButton);
                                    layout.addView(greenLayout);
                                } else {
                                    Toast.makeText(getApplicationContext(), "Tag is already added", Toast.LENGTH_LONG).show();
                                    addNewTag.setText("add new tag \"" + tagName + "\"");
                                    editTag.setText(tagName);
                                    editTag.setSelection(tagName.length());
                                }
                            } else {
                                Toast.makeText(getApplicationContext(), "Tag can not contain special characters", Toast.LENGTH_LONG).show();
                                addNewTag.setText("add new tag \"" + tagName + "\"");
                                editTag.setText(tagName);
                                editTag.setSelection(tagName.length());
                            }

                        }
                    } else {
                        addNewTag.setVisibility(View.GONE);
                        addNewTag.setText("");
                    }
                } else {
                    addNewTag.setVisibility(View.GONE);
                    addNewTag.setText("");
                }
            }
        });

        addNewTag.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                ArrayAdapter<String> adapter = (ArrayAdapter<String>) allTagList.getAdapter();
                String tagName;
                tagName = editTag.getText().toString().trim();

                Pattern pattern = Pattern.compile("^[^<>={}%*+/\\[\\]\\\u00D7\u00F7\u00B1\u2213]*$");
                Matcher matcher = pattern.matcher(tagName);
                if (matcher.find()) {
                    if (!isAlreadyExistInArrayList(tagName, saveTags)) {
                        saveTags.add(tagName);
                        editTag.setText("");

                        String singleItem;
                        for (int i = 0; i < adapter.getCount(); i++) {
                            singleItem = adapter.getItem(i);
                            if (singleItem.equalsIgnoreCase(tagName)) {
                                allSavedTags.add(singleItem);
                                adapter.remove(singleItem);
                                adapter.getFilter().filter(inputChar);
                                adapter.notifyDataSetChanged();
                            }
                        }

                        greenLayout = new LinearLayout(getApplicationContext());
                        greenLayout.setOrientation(LinearLayout.HORIZONTAL);
                        greenLayout.setBackgroundResource(R.drawable.chip_shape);
                        float scale = getResources().getDisplayMetrics().density;
                        int dpAsPixels = (int) (6 * scale + 0.5f);
                        greenLayout.setPadding(dpAsPixels, dpAsPixels, dpAsPixels, dpAsPixels);


                        greenLayout.setId(idTag + 1);
                        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                        params.setMargins(0, 0, 20, 0);
                        greenLayout.setLayoutParams(params);

                        greenLayout.setGravity(Gravity.CENTER_VERTICAL);

                        tagTextView = new TextView(getApplicationContext());

                        tagTextView.setText(tagName);
                        tagTextView.setTextColor(Color.parseColor("#333333"));

                        tagTextView.setTextSize(16);
                        tagTextView.setGravity(Gravity.CENTER_VERTICAL);

                        tagDeleteIconButton = new TextView(getApplicationContext());
                        tagDeleteIconButton.setTypeface(font);
                        tagDeleteIconButton.setText(R.string.icon_close_circle);
                        tagDeleteIconButton.setTextColor(Color.parseColor("#333333"));
                        tagDeleteIconButton.setTextSize(18);
                        tagDeleteIconButton.setGravity(Gravity.CENTER_VERTICAL);
                        tagDeleteIconButton.setPadding(8, 0, 0, 0);

                        final int idTagFinal = idTag + 1;
                        idTag++;

                        final String tagNameFinal = tagName;

                        tagDeleteIconButton.setOnClickListener(new View.OnClickListener() {
                            @Override
                            public void onClick(View v) {
                                saveTags.remove(tagNameFinal);

                                if (isAlreadyExistInArrayList(tagNameFinal, allSavedTags)) {
                                    allSavedTags.remove(tagNameFinal);
                                    ArrayAdapter<String> adapter = (ArrayAdapter<String>) allTagList.getAdapter();
                                    adapter.add(tagNameFinal);

                                    adapter.sort(new MyComparator());

                                    adapter.getFilter().filter(inputChar);
                                    adapter.notifyDataSetChanged();
                                }


                                LinearLayout tempGreenLayout = (LinearLayout) findViewById(idTagFinal);
                                layout.removeView(tempGreenLayout);
                                if (saveTags.size() == 0)
                                    horizontalScrollView.setVisibility(View.GONE);
                            }
                        });


                        editTag.setText("");
                        addNewTag.setVisibility(View.GONE);
                        addNewTag.setText("");

                        horizontalScrollView.setVisibility(View.VISIBLE);
                        greenLayout.addView(tagTextView);
                        greenLayout.addView(tagDeleteIconButton);
                        layout.addView(greenLayout);
                    } else {
                        Toast.makeText(getApplicationContext(), "Tag is already added", Toast.LENGTH_LONG).show();
                    }
                } else {
                    Toast.makeText(getApplicationContext(), "Tag can not contain special characters", Toast.LENGTH_LONG).show();
                }
            }
        });

        logScreenViewEvent();
    }

    // screenview analytics event
    void logScreenViewEvent() {
        FileOutputStream fos;
        try {
            fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
            JSONObject eventJson = new JSONObject();
            eventJson.put("event_name", "ScreenView");
            Calendar calObj = Calendar.getInstance();
            long tsValue = calObj.getTime().getTime();
            eventJson.put("event_ts", tsValue);
            JSONObject paramJson = new JSONObject();
            paramJson.put("name", "Add Tags");
            paramJson.put("previous", "ShareExtension");
            eventJson.put("params", paramJson);
            String strTowrite = eventJson.toString() + "\n";
            fos.write(strTowrite.getBytes());
            fos.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private boolean isAlreadyExistInArrayList(String tagName, ArrayList<String> tagList) {
        boolean isExist = false;
        for (int i = 0; i < tagList.size(); i++) {
            if (tagList.get(i).equalsIgnoreCase(tagName)) {
                isExist = true;
            }
        }

        return isExist;
    }

    private void prepareTagList() {
        getTagPost();
    }

    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        // Inflate the menu; this adds items to the action bar if it is present.
        getMenuInflater().inflate(R.menu.tag_menu, menu);
        return true;
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        // Handle action bar item clicks here. The action bar will
        // automatically handle clicks on the Home/Up button, so long
        // as you specify a parent activity in AndroidManifest.xml.
        int id = item.getItemId();

        if (id == R.id.action_save) {
            Toast.makeText(getApplicationContext(), "Tags added", Toast.LENGTH_LONG).show();

            try {

                SharedPreferences settings = getApplicationContext().getSharedPreferences("wit_player_shared_preferences", getApplicationContext().MODE_PRIVATE);
                SharedPreferences.Editor editor = settings.edit();
                Boolean isArticleSaved = settings.getBoolean("isArticleSaved", false);
                Log.i(TAG, "is Article Saved: " + isArticleSaved);
                if (isArticleSaved) {
                    articleId = settings.getString("articleId", "");
                    addTagPost();
                } else {
                    editor.putBoolean("isTagSaved", true);
                    Gson gson = new Gson();
                    String allNames = gson.toJson(saveTags);
                    editor.putString("saveTagAllNames", allNames);
                    editor.commit();
                }

                editor.putBoolean("isArticleSaved", false);
                editor.commit();

            } catch (Exception e) {
//                System.out.println("savetag function exception");
            }

            this.finish();
            return true;
        }

        return super.onOptionsItemSelected(item);
    }

        // get tag list http request
    private void getTagPost() {
        executorService.execute(() -> {
            try {
                //graphql query for get tags
                String getTagQuery = "query {" +
                        "getTags(orderBy: name_ASC) {" +
//                        "getTags(orderBy: name_ASC, first: 100, skip: 0) {" +
                        "success msg msgId " +
                        "data {" +
                        "id name createdAt updatedAt}" +
                        "}}";

                //get tags request body
                JSONObject requestBody = new JSONObject();
                requestBody.put("operationName", null);
                requestBody.put("variables", new JSONObject());
                requestBody.put("query", getTagQuery);

                //get tags request headers
                Map<String, String> headerMap = new HashMap<String, String>();

                //execute get tags request
                String resStr = Utils.makeHttpPost(requestBody, headerMap, getApplicationContext());
                mainHandler.post(() -> handleGetTagResponse(resStr));
            } catch (Exception e) {
                mainHandler.post(() -> Log.i(TAG, "get tags exception occurred"));
            }
        });
    }

    private void handleGetTagResponse(String result) {
        try {
                Log.i(TAG, "get tags request successfully completed");
                JSONObject tagJson = new JSONObject(result);
                Boolean isSuccess = tagJson.getJSONObject("data").getJSONObject("getTags").getBoolean("success");
                if (!isSuccess) {
                    Log.i(TAG, "get tags request success false");
                } else {
                    Log.i(TAG, "get tags request success true");
                    JSONArray tagListGraph = tagJson.getJSONObject("data").getJSONObject("getTags").getJSONArray("data");
                    spinner.setVisibility(View.GONE);
                    ArrayAdapter<String> adapter = (ArrayAdapter<String>) allTagList.getAdapter();
                    List<String> values = new ArrayList<>();
                    for (int i = 0; i < tagListGraph.length(); i++) {
                        values.add(tagListGraph.getJSONObject(i).getString("name"));
                        allTagJson.put(tagListGraph.getJSONObject(i));
                    }
                    adapter.addAll(values);
                    allTagList.setOnItemClickListener(new AdapterView.OnItemClickListener() {
                            @Override
                            public void onItemClick(AdapterView<?> adapterView, View view, int i, long l) {
                                String tempTag = (String) allTagList.getItemAtPosition(i);
                                Log.i(TAG, "on item click " + adapter.getCount());

                                final ArrayAdapter<String> adapter = (ArrayAdapter<String>) allTagList.getAdapter();
                                String tagName;
                                adapter.remove(tempTag);
                                adapter.getFilter().filter(inputChar);
                                saveTags.add(tempTag);
                                allSavedTags.add(tempTag);
                                Log.i(TAG, "on item click after remove " + adapter.getCount());
                                adapter.notifyDataSetChanged();

                                greenLayout = new LinearLayout(getApplicationContext());
                                greenLayout.setOrientation(LinearLayout.HORIZONTAL);
                                greenLayout.setBackgroundResource(R.drawable.chip_shape);
                                float scale = getResources().getDisplayMetrics().density;
                                int dpAsPixels = (int) (6 * scale + 0.5f);
                                greenLayout.setPadding(dpAsPixels, dpAsPixels, dpAsPixels, dpAsPixels);

                                greenLayout.setId(idTag + 1);
                                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                                        ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                                params.setMargins(0, 0, 20, 0);
                                greenLayout.setLayoutParams(params);

                                greenLayout.setGravity(Gravity.CENTER_VERTICAL);

                                tagTextView = new TextView(getApplicationContext());

                                tagTextView.setText(tempTag);
                                tagTextView.setTextColor(Color.parseColor("#333333"));
                                tagTextView.setTextSize(16);
                                tagTextView.setGravity(Gravity.CENTER_VERTICAL);

                                tagDeleteIconButton = new TextView(getApplicationContext());
                                tagDeleteIconButton.setTypeface(font);
                                tagDeleteIconButton.setText(R.string.icon_close_circle);
                                tagDeleteIconButton.setTextColor(Color.parseColor("#333333"));
                                tagDeleteIconButton.setTextSize(18);
                                tagDeleteIconButton.setGravity(Gravity.CENTER_VERTICAL);
                                tagDeleteIconButton.setPadding(8, 0, 0, 0);

                                final int idTagFinal = idTag + 1;
                                idTag++;

                                final String tagNameFinal = tempTag;

                                tagDeleteIconButton.setOnClickListener(new View.OnClickListener() {
                                    @Override
                                    public void onClick(View v) {
                                        saveTags.remove(tagNameFinal);

                                        if (isAlreadyExistInArrayList(tagNameFinal, allSavedTags)) {
                                            allSavedTags.remove(tagNameFinal);
                                            adapter.add(tagNameFinal);

                                            adapter.sort(new MyComparator());

                                            adapter.getFilter().filter(inputChar);
                                            adapter.notifyDataSetChanged();
                                        }

                                        LinearLayout tempGreenLayout = (LinearLayout) findViewById(idTagFinal);
                                        layout.removeView(tempGreenLayout);
                                        if (saveTags.size() == 0)
                                            horizontalScrollView.setVisibility(View.GONE);
                                    }
                                });

                                horizontalScrollView.setVisibility(View.VISIBLE);
                                greenLayout.addView(tagTextView);
                                greenLayout.addView(tagDeleteIconButton);
                                layout.addView(greenLayout);
                            }
                        });
                    adapter.notifyDataSetChanged();
                }
            
        } catch (Exception e) {
            Log.i(TAG, "onPostExecute get tag exception");
        }
    }

    private class MyComparator implements Comparator<String> {
        @Override
        public int compare(String lhs, String rhs) {
            return lhs.toLowerCase().compareTo(rhs.toLowerCase());
        }
    }

    // add tag http request
    private void addTagPost() {
        executorService.execute(() -> {
            try {
                //graphql query for add tag to article
                String addTagQuery = "mutation addArticleTags($articleId: String!, $tagNames: [String!], $tagId: [ID!], $nameOnly: Boolean){" +
                        "addArticleTags(articleID: $articleId, tagNames: $tagNames, tagIDs: $tagId, nameOnly: $nameOnly){" +
                        "success msg msgId " +
                        "data {" +
                        "id }" +
                        "}}";

                //add tags request variables
                JSONObject reqVariable = new JSONObject();
                reqVariable.put("articleId", articleId);

                if (saveTags.size() == 0) {
                    reqVariable.put("tagNames", new JSONArray());
                } else {
                    reqVariable.put("tagNames", new JSONArray(saveTags));
                }

                reqVariable.put("nameOnly", true);

                //add tags request body
                JSONObject requestBody = new JSONObject();
                requestBody.put("operationName", "addArticleTags");
                requestBody.put("variables", reqVariable);
                requestBody.put("query", addTagQuery);

                //add tags request headers
                Map<String, String> headerMap = new HashMap<String, String>();

                //execute add tags request
                String resStr = Utils.makeHttpPost(requestBody, headerMap, getApplicationContext());
                mainHandler.post(() -> handleAddTagResponse(resStr));
            } catch (Exception e) {
                mainHandler.post(() -> Log.i(TAG, "add tags exception occurred"));
            }
        });
    }

    private void handleAddTagResponse(String result) {
        try {
                Log.i(TAG, "add tags request successfully completed");
                JSONObject tagJson = new JSONObject(result);
                Boolean isSuccess = tagJson.getJSONObject("data").getJSONObject("addArticleTags").getBoolean("success");
                if (!isSuccess) {
                    Log.i(TAG, "add tags request success false");
                } else {
                    Log.i(TAG, "add tags request success true");
                    String tagNames = saveTags.toString();
                    int lastIndex = tagNames.length() - 1;
                    logTagSaveEvent(tagNames.substring(1, lastIndex));
                }
        } catch (Exception e) {
            Log.i(TAG, "onPostExecute add tag exception");
        }
    }

    // tag save analytics event
    void logTagSaveEvent(String name) {
        FileOutputStream fos;
        try {
            fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
            JSONObject eventJson = new JSONObject();
            eventJson.put("event_name", "TagSave");
            Calendar calObj = Calendar.getInstance();
            long tsValue = calObj.getTime().getTime();
            eventJson.put("event_ts", tsValue);
            JSONObject paramJson = new JSONObject();
            paramJson.put("name", name);
            paramJson.put("source", "Extension");
            eventJson.put("params", paramJson);
            String strTowrite = eventJson.toString() + "\n";
            fos.write(strTowrite.getBytes());
            fos.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

}
