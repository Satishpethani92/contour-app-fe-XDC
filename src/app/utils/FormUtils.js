const hasPermissionPair = (role, status) => permission => {
  if (permission.role && permission.status) {
    return permission.role === role && permission.status === status;
  } else if (permission.role && !permission.status) {
    return permission.role === role;
  } else if (!permission.role && permission.status) {
    return permission.status === status;
  }
};

const FormUtils = {
  groupFieldsIntoRows: (fieldList, totalCol = 12) => {
    let result = [];
    let nextRow = [];
    let col = 0;

    fieldList.forEach(item => {
      nextRow.push(item);
      col += item.col;

      if (col >= totalCol) {
        result.push(nextRow);
        nextRow = [];
        col = 0;
      }
    });

    result.push(nextRow);

    return result;
  },
  canInput: (metaData, role, status) => {
    if (!metaData.inputPermissions) {
      return true;
    } else {
      return metaData.inputPermissions.find(hasPermissionPair(role, status));
    }
  },
  canView: (metaData, role, status) => {
    let visible, invisible;
    if (metaData.visible) {
      visible = !!metaData.visible.find(hasPermissionPair(role, status));
    } else {
      visible = true;
    }

    if (metaData.invisible) {
      invisible = !!metaData.invisible.find(hasPermissionPair(role, status));
    } else {
      invisible = false;
    }

    return visible && !invisible;
  },
  findMemberMetaData: (metaData, path) => {
    const list = path.split('.');
    let target = metaData;
    list.forEach(
      key => (target = target.properties.find(prop => prop.name === key))
    );
    return target;
  }
};

export default FormUtils;
