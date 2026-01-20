package com.eclat.myloft;

import android.app.Activity;
import android.content.Context;
import android.graphics.Typeface;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.Filter;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;

public class MyArrayAdapter extends BaseAdapter {
    private Activity activity;
    private List<CollectionItem> collectionItems;
    private List<CollectionItem> originalItems;
    Typeface font;

    public MyArrayAdapter(Activity activity, List<CollectionItem> values) {
        this.activity = activity;
        this.collectionItems = values;
        this.originalItems = values;
        font = Typeface.createFromAsset(activity.getAssets(), "fonts/icomoon.ttf");
    }

    @Override
    public int getCount() {
        return collectionItems.size();
    }

    @Override
    public Object getItem(int i) {
        return null;
    }

    @Override
    public long getItemId(int i) {
        return 0;
    }

    @Override
    public View getView(final int position, View convertView, ViewGroup parent) {
        LayoutInflater inflater = (LayoutInflater) activity
                .getSystemService(Context.LAYOUT_INFLATER_SERVICE);
        convertView = inflater.inflate(R.layout.collection_item, null);
        TextView textView = (TextView) convertView.findViewById(R.id.colTitle);
        TextView iconView = (TextView) convertView.findViewById(R.id.colIcon);
        CollectionItem citem = collectionItems.get(position);
        textView.setText(citem.getTitle());

        boolean is = citem.getIsSelected();
        if (is) {
            iconView.setTypeface(font);
        } else {
            iconView.setVisibility(View.INVISIBLE);
        }

        convertView.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                setSelected(position);
            }
        });

        return convertView;
    }

    public void setSelected(int index) {
        for (int i = 0; i < collectionItems.size(); i++) {
            collectionItems.get(i).setIsSelected(false);
        }
        for (int i = 0; i < originalItems.size(); i++) {
            originalItems.get(i).setIsSelected(false);
        }
        CollectionItem citem = collectionItems.get(index);
        citem.setIsSelected(true);
        notifyDataSetChanged();
    }

    public void setSelected(String newColName) {
        for (int i = 0; i < collectionItems.size(); i++) {
            collectionItems.get(i).setIsSelected(false);
        }
        for (int i = 0; i < originalItems.size(); i++) {
            originalItems.get(i).setIsSelected(false);
        }
        for (int k = 0; k < collectionItems.size(); k++) {
            if (collectionItems.get(k).getTitle().equalsIgnoreCase(newColName)) {
                collectionItems.get(k).setIsSelected(true);
                break;
            }
        }
        notifyDataSetChanged();
    }

    public Filter getFilter() {
        return new Filter() {
            @Override
            protected FilterResults performFiltering(CharSequence constraint) {
                FilterResults results = new FilterResults();
                if (constraint == null || constraint.length() == 0) {
                    //no search, so just return all the data
                    results.count = originalItems.size();
                    results.values = originalItems;
                } else {
                    List<CollectionItem> resultsData = new ArrayList<>();
                    String searchStr = constraint.toString().toUpperCase();
                    for (CollectionItem cm : originalItems) {
                        String s = cm.getTitle();
                        if (s.toUpperCase().contains(searchStr)) resultsData.add(cm);
                    }
                    results.count = resultsData.size();
                    results.values = resultsData;
                }
                return results;
            }

            @Override
            protected void publishResults(CharSequence constraint, FilterResults results) {
                collectionItems = (List<CollectionItem>) results.values;
                notifyDataSetChanged();
            }
        };
    }

    public void updateResults(List<CollectionItem> results) {
        collectionItems = results;
        notifyDataSetChanged();
    }

    public void clear() {
        collectionItems.clear();
        originalItems.clear();
        notifyDataSetChanged();
    }

    public void addAll(List values) {
        collectionItems.addAll(values);
        originalItems = collectionItems;
        notifyDataSetChanged();
    }
}
