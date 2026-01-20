package com.eclat.myloft;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;

import androidx.appcompat.app.AppCompatActivity;

import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.KeyEvent;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.ListView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class CollectionActivity extends AppCompatActivity {
    private final String TAG = "MoveToCollection";
    ListView collectionList;
    EditText editCollection;
    TextView addNewCollection;
    private ProgressBar spinner;
    String defaultCollectionId;
    String selectedCollectionId;
    String selectedCollectionName;
    String articleId;
    String newCollectionName;
    List values;
    CharSequence inputChar = "";
    private TextView collectionEmpty, collectionEmpty1;
    JSONArray allCollectionJson = new JSONArray();
    private final ExecutorService executorService = Executors.newSingleThreadExecutor(); // ExecutorService for background tasks

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_collection);

        editCollection = (EditText) findViewById(R.id.editText);
        addNewCollection = (TextView) findViewById(R.id.addNewCollection);
        spinner = (ProgressBar) findViewById(R.id.progressBar3);
        spinner.setVisibility(View.VISIBLE);

        collectionList = (ListView) findViewById(R.id.collectionList);

        collectionEmpty = (TextView) findViewById(R.id.collectionEmpty);
        collectionEmpty1 = (TextView) findViewById(R.id.collectionEmpty1);

        values = new ArrayList<CollectionItem>();
        MyArrayAdapter adapter = new MyArrayAdapter(this, values);
        collectionList.setAdapter(adapter);
        Handler handler = new Handler();
        Runnable r = new Runnable() {
            @Override
            public void run() {
                prepareCollectionList();
            }
        };
        handler.postDelayed(r, 1500);

        editCollection.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence charSequence, int i, int i1, int i2) {}

            @Override
            public void onTextChanged(CharSequence charSequence, int i, int i1, int i2) {
                MyArrayAdapter adapter = (MyArrayAdapter) collectionList.getAdapter();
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
                        addNewCollection.setVisibility(View.VISIBLE);
                        addNewCollection.setText("add new collection \"" + temp + "\"");
                    } else {
                        addNewCollection.setVisibility(View.GONE);
                        addNewCollection.setText("");
                    }
                } else {
                    addNewCollection.setVisibility(View.GONE);
                    addNewCollection.setText("");
                }
            }
        });

        editCollection.setOnEditorActionListener(new TextView.OnEditorActionListener() {
            @Override
            public boolean onEditorAction(TextView textView, int i, KeyEvent keyEvent) {
                if (i == EditorInfo.IME_ACTION_DONE) {
                    saveNewCollection();
                    return true;
                }
                return false;
            }
        });

        addNewCollection.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                saveNewCollection();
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
            paramJson.put("name", "Move To COllection");
            paramJson.put("previous", "ShareExtension");
            eventJson.put("params", paramJson);
            String strTowrite = eventJson.toString() + "\n";
            fos.write(strTowrite.getBytes());
            fos.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    // to save new collection when clicked on "Add new collection" or pressed enter after typing collection name
    private void saveNewCollection() {
        MyArrayAdapter adapter = (MyArrayAdapter) collectionList.getAdapter();
        newCollectionName = editCollection.getText().toString().trim();
//        System.out.println("new col name:  " + newCollectionName);
        CollectionItem citem;
        boolean isCollectionExist = false;
        for (int i = 0; i < values.size(); i++) {
            citem = (CollectionItem) values.get(i);
            if (citem.getTitle().equalsIgnoreCase(newCollectionName)) {
                isCollectionExist = true;
                break;
            }
        }

        if (!isCollectionExist) {
            executeTask("saveNewCollectionPost", newCollectionName);
        } else {
            //select exist collection
            adapter.setSelected(newCollectionName);
        }
    }

    private void prepareCollectionList() {
        executeTask("getCollectionPost", null);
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
            //System.out.println("Favorite clicked");
            CollectionItem citem;
            for (int i = 0; i < values.size(); i++) {
                citem = (CollectionItem) values.get(i);
                if (citem.getIsSelected()) {
                    selectedCollectionName = citem.getTitle();
                    selectedCollectionId = citem.getId();
                }
            }
//            System.out.println(defaultCollectionId);
//            System.out.println(selectedCollectionName);
//            System.out.println(selectedCollectionId);
            Toast.makeText(getApplicationContext(), "Article added to " + selectedCollectionName,
                    Toast.LENGTH_LONG).show();

            SharedPreferences settings = getApplicationContext().getSharedPreferences("wit_player_shared_preferences", getApplicationContext().MODE_PRIVATE);
            SharedPreferences.Editor editor = settings.edit();
            Boolean isArticleSaved = settings.getBoolean("isArticleSaved", false);
            Log.i(TAG, "is Article Saved: " + isArticleSaved);
            if (isArticleSaved) {
                articleId = settings.getString("articleId", "");
                executeTask("addCollectionPost", articleId);
            } else {
                editor.putBoolean("isCollectionSaved", true);
                editor.putString("defaultCollectionId", defaultCollectionId);
                editor.putString("selectedCollectionId", selectedCollectionId);
                editor.putString("selectedCollectionName", selectedCollectionName);
                editor.commit();
            }

            editor.putBoolean("isArticleSaved", false);
            editor.commit();

            finish();
            return true;
        }

        return super.onOptionsItemSelected(item);
    }

    // Generic method to execute tasks using ExecutorService
    private void executeTask(String taskType, String param) {
        executorService.execute(() -> {
            try {
                String result = "";
                switch (taskType) {
                    case "getCollectionPost":
                        result = getCollectionPost();
                        break;
                    case "saveNewCollectionPost":
                        result = saveNewCollectionPost(param);
                        break;
                    case "addCollectionPost":
                        result = addCollectionPost(param);
                        break;
                }
                String finalResult = result;
                runOnUiThread(() -> handleTaskResult(taskType, finalResult));
            } catch (Exception e) {
                Log.e(TAG, "Error executing task: " + taskType, e);
            }
        });
    }

    // Handle the result of the task on the UI thread
    private void handleTaskResult(String taskType, String result) {
        try {
            switch (taskType) {
                case "getCollectionPost":
                    if (result.equals("exception")) {
                        Log.i(TAG, "get collections exception occurred");
                    } else {
                        JSONObject tagJson = new JSONObject(result);
                        Boolean isSuccess = tagJson.getJSONObject("data")
                                .getJSONObject("getCollections")
                                .getBoolean("success");

                        if (!isSuccess) {
                            Log.i(TAG, "get collections request success false");
                        } else {
                            JSONArray collectionListGraph = tagJson.getJSONObject("data")
                                    .getJSONObject("getCollections")
                                    .getJSONArray("data");

                            spinner.setVisibility(View.GONE);
                            MyArrayAdapter adapter = (MyArrayAdapter) collectionList.getAdapter();
                            adapter.clear();
                            values = new ArrayList<CollectionItem>();

                            for (int i = 0; i < collectionListGraph.length(); i++) {
                                boolean isDefaultValue = collectionListGraph.getJSONObject(i).getBoolean("isDefault");
                                if (isDefaultValue) {
                                    defaultCollectionId = collectionListGraph.getJSONObject(i).getString("id");
                                }

                                JSONObject jb = collectionListGraph.getJSONObject(i);
                                CollectionItem citem = new CollectionItem(jb.getString("title"), jb.getString("id"), false);
                                values.add(citem);
                                allCollectionJson.put(collectionListGraph.getJSONObject(i));
                            }

                            adapter.addAll(values);
                        }
                    }
                    break;

                case "saveNewCollectionPost":
                    if (result.equals("exception")) {
                        Log.i(TAG, "save new collection exception occurred");
                    } else {
                        JSONObject colJson = new JSONObject(result);
                        Boolean isSuccess = colJson.getJSONObject("data")
                                .getJSONObject("addCollection")
                                .getBoolean("success");

                        if (!isSuccess) {
                            Log.i(TAG, "save new collection request success false");
                        } else {
                            logCollectionSaveEvent(newCollectionName);

                            String colId = colJson.getJSONObject("data").getJSONObject("addCollection").getJSONObject("data").getString("id");
                            CollectionItem citem = new CollectionItem(newCollectionName, colId, true);
                            values.add(citem);
                            Collections.sort(values, new MyComparator());
                            MyArrayAdapter adapter = (MyArrayAdapter) collectionList.getAdapter();
                            adapter.clear();
                            adapter.addAll(values);
                            adapter.setSelected(newCollectionName);
                            editCollection.setText("");
                        }
                    }
                    break;

                case "addCollectionPost":
                    if (result.equals("exception")) {
                        Log.i(TAG, "add to collection exception occurred");
                    } else {
                        JSONObject tagJson = new JSONObject(result);
                        Boolean isSuccess = tagJson.getJSONObject("data")
                                .getJSONObject("editArticleCollection")
                                .getBoolean("success");

                        if (!isSuccess) {
                            Log.i(TAG, "add to collection request success false");
                        } else {
                            logCollectionChangeEvent(selectedCollectionName);
                        }
                    }
                    break;
            }
        } catch (Exception e) {
            Log.e(TAG, "Error handling task result: " + taskType, e);
        }
    }

    // Methods to perform network operations
    private String getCollectionPost() {
        try {
            String getCollectionQuery = "query {" +
                    "getCollections(order: title_ASC) {" +
                    "success msg msgId " +
                    "data {" +
                    "id title isDefault createdAt updatedAt}" +
                    "}}";

            JSONObject requestBody = new JSONObject();
            requestBody.put("operationName", null);
            requestBody.put("variables", new JSONObject());
            requestBody.put("query", getCollectionQuery);

            Map<String, String> headerMap = new HashMap<>();
            return Utils.makeHttpPost(requestBody, headerMap, getApplicationContext());
        } catch (Exception e) {
            return "exception";
        }
    }

    private String saveNewCollectionPost(String newCollectionName) {
        try {
            String saveToNewCollectionQuery = "mutation addCollection($title: String!, $description: String!){" +
                    "addCollection(title: $title, description: $description){" +
                    "msg success msgId " +
                    "data{" +
                    "title id isDefault description createdAt updatedAt" +
                    "}}}";

            JSONObject reqVariable = new JSONObject();
            reqVariable.put("title", newCollectionName);
            reqVariable.put("description", "");

            JSONObject requestBody = new JSONObject();
            requestBody.put("operationName", "addCollection");
            requestBody.put("variables", reqVariable);
            requestBody.put("query", saveToNewCollectionQuery);

            Map<String, String> headerMap = new HashMap<>();
            return Utils.makeHttpPost(requestBody, headerMap, getApplicationContext());
        } catch (Exception e) {
            return "exception";
        }
    }

    private String addCollectionPost(String articleId) {
        try {
            String addToCollectionQuery = "mutation editArticleCollection($id: String!, $currentCollectionID: String!, $newCollectionID: String!){" +
                    "editArticleCollection(id: $id, currentCollectionID: $currentCollectionID, newCollectionID: $newCollectionID){" +
                    "success msg msgId " +
                    "data {" +
                    "id }" +
                    "}}";

            JSONObject reqVariable = new JSONObject();
            reqVariable.put("id", articleId);
            reqVariable.put("currentCollectionID", defaultCollectionId);
            reqVariable.put("newCollectionID", selectedCollectionId);

            JSONObject requestBody = new JSONObject();
            requestBody.put("operationName", "editArticleCollection");
            requestBody.put("variables", reqVariable);
            requestBody.put("query", addToCollectionQuery);

            Map<String, String> headerMap = new HashMap<>();
            return Utils.makeHttpPost(requestBody, headerMap, getApplicationContext());
        } catch (Exception e) {
            return "exception";
        }
    }

    // Comparator for sorting collections
    private class MyComparator implements Comparator<CollectionItem> {
        @Override
        public int compare(CollectionItem lhs, CollectionItem rhs) {
            return lhs.getTitle().toLowerCase().compareTo(rhs.getTitle().toLowerCase());
        }
    }

    // collection save analytics event
    void logCollectionSaveEvent(String name) {
        FileOutputStream fos;
        try {
            fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
            JSONObject eventJson = new JSONObject();
            eventJson.put("event_name", "CollectionSave");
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

    // collection change analytics event
    void logCollectionChangeEvent(String name) {
        FileOutputStream fos;
        try {
            fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
            JSONObject eventJson = new JSONObject();
            eventJson.put("event_name", "CollectionChange");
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